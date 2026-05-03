# Orbit

An interactive solar system explorer built with [Module Federation for Vite](https://github.com/module-federation/vite). Pick a planet, drag to tilt the illustration, scroll to zoom, or use ← and → to cycle through all eight worlds.

![Saturn in the explorer](docs/explorer.png)

## Run locally

Tested with Node 26 and npm.

```sh
npm ci
npm run dev
```

Open [Orbit](http://localhost:5173). For production builds, stop the dev servers and run `npm run build && npm run preview`.

## How the pieces fit

Three Vite apps run on separate origins. The shell imports both remotes concurrently at runtime. Each remote exports plain JavaScript, so the apps need no shared framework.

| App | Port | Responsibility |
| --- | --- | --- |
| shell | 5173 | Navigation, gestures, comparison and responsive layout |
| renderer | 5174 | Exposes `renderer/api` through an ESM `remoteEntry.js`. Draws and caches Canvas illustrations using seeded noise, directional lighting and translucent rings. |
| atlas | 5175 | Exposes `atlas/api` through `mf-manifest.json`. Supplies planet descriptions, colors and measurements. |

Change the localhost origins in [federation.js](federation.js) before deploying elsewhere. Rebuild all three apps and serve each dist directory at its configured origin with cross-origin access for the shell.

## Compare

Choose two planets to see their equatorial diameters at the same scale. Explorer sizes each planet independently. Textures and colors are artistic interpretations. Measurements follow the [NASA Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/). M km means million kilometers.

![Jupiter compared with Saturn](docs/compare.png)

## Mobile

Swipe the planet dock to find another world. Use the zoom buttons below the planet.

<img src="docs/mobile.png" width="300" alt="Orbit on a phone">

## End-to-end tests

Free ports 5173–5175 first. Playwright starts all three preview servers after npm builds the apps.

```sh
npx playwright install chromium
npm test
```

Run `SCREENSHOTS=1 npm test` to refresh the README images. The tests check both remote requests, rendered pixels, rotation, zoom, reset, keyboard navigation, comparison and mobile layout.

### Network audit

Run `npm run test:dev` for Vite development servers or `npm run test:all` for both builds and development. The outage tests deliberately block one endpoint at a time. Expect federation errors in those server logs. Each test restores the endpoint and checks that reload brings back all eight planets.

On Chromium with Vite 8.4.6 and @module-federation/vite 1.26.3, the clean navigation test recorded 17 HTTP responses in preview and 34 in development. Neither run produced a failed request, browser error or warning. The manifest, each remote entry and each exposed API loaded once. Changing views reused the loaded remotes.

The [9d6ef2a build](https://pkg.pr.new/@module-federation/vite@9d6ef2a) pinned in the lockfile reports the same package version. It recorded 16 responses in preview and 34 in development. All 12 strict checks passed in preview. In development the single-request check failed on all three repeat runs.

#### Duplicate host initialization request in development

Chromium reports two URLs serving identical JavaScript after stripping the inline source maps. The [network test](tests/network.spec.js) uses Chrome DevTools Protocol to capture their initiators.

| Initiator | URL prefix for the same hostAutoInit module |
| --- | --- |
| HTML entry proxy | `/@id/virtual:mf:` |
| loadRemote wrapper | `/@id/__x00__virtual:mf:` |

Production preview requests one hostInit chunk. The duplicate dev download does not establish that the federation runtime initialized twice.

The default test checks code equality and annotates the known duplicate. To reproduce the single-request assertion failure on the pinned version, run

```sh
STRICT_INIT=1 npm run test:dev -- -g 'trace host initialization'
```

For downloadable JSON traces of responses and initiators, run `npm run test:dev -- tests/network.spec.js --reporter=html` and open the Playwright report.
