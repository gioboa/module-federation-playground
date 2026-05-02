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
