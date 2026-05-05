# Orbit

An interactive solar system explorer built with [Module Federation for Vite](https://github.com/module-federation/vite). Pick a planet, drag to tilt the illustration, scroll to zoom, or use ← and → to cycle through all eight worlds.

![Saturn in the explorer](docs/explorer.png)

**Start tour** advances every six seconds. Pick a planet or drag the illustration to take control. The nebula, star trails, instrument rings and planetary lighting are generated locally. Orbit respects reduced motion preferences. The **About Orbit** dialog includes an ambient motion switch.

## Run locally

Tested with Node 26 and npm.

```sh
npm ci
npm run dev
```

Open [Orbit](http://localhost:5173). For production builds, stop the dev servers and run `npm run build && npm run preview`.

## How the pieces fit

Seven Vite apps run on separate origins. The vanilla shell imports the renderer and atlas concurrently. With `shareStrategy: "loaded-first"`, the two Lab remotes stay off the network until the first visit. Signal registers its own remotes at runtime.

| App | Port | Responsibility |
| --- | --- | --- |
| shell | 5173 | Navigation, gestures, comparison and responsive layout |
| renderer | 5174 | Exposes `renderer/api` through an ESM `remoteEntry.js`. Draws and caches Canvas illustrations using seeded noise, directional lighting and translucent rings. |
| atlas | 5175 | Exposes `atlas/api` through `mf-manifest.json`. Supplies planet descriptions, colors and measurements. |
| console-ui | 5176 | React 19 controls, CSS Modules and direct ESM entry for `controls/panel`. Fast Refresh is disabled for this remote because the host is vanilla. |
| flight | 5177 | Vue 3 single-file component with scoped CSS. Resolves `flight/plot` via a manifest under `/flight/`. |
| signal | 5178 | Svelte 5 custom element. The manifest under `/radio/` points at a hashed production entry. |
| relay | 5179 | Independent build of the same element served through `relay.js`. |

The shell provides `nanostores` as a singleton. Both framework remotes consume it with `import: false`. Before mounting, the shell checks that all three received the same `atom` function. Closing Lab unmounts both frameworks and cancels animation. A delayed response cannot mount into a later session.

Change the localhost origins in [federation.js](federation.js) and [radio.js](shell/radio.js) before deploying elsewhere. Rebuild all seven apps and serve each dist directory at its configured origin with cross-origin access for the shell.

## Signal

Send a pulse from the Sun, scrub the timeline or speed up playback to 6000×. The clock uses the catalog distance divided by 299,792.458 km/s. The drawing is schematic. The slotted planet comes from the canvas renderer while Svelte owns the controls and animations inside a shadow root.

![A pulse travelling to Saturn at 300×](docs/signal.png)

On the first visit, a dedicated federation runtime registers two sources. If the primary fails or takes over four seconds, the shell tries the backup. Only the winning constructor is registered as `orbit-clock`. The selection lasts until reload. If both fail, other views remain available.

The [Signal tests](tests/signal.spec.js) interrupt manifest, entry and component delivery separately. They also hold a successful primary response until the backup is live and verify it cannot replace the active component.

## Launch lab

Select **Lab**, adjust speed and elevation, then launch the probe. Switch planets to compare range and flight time with the same initial conditions. This idealized model assumes uniform gravity, level ground and no atmosphere. Playback takes three seconds regardless of the computed flight time.

![React controls and Vue flight plot](docs/lab.png)

## Compare

Choose two planets to see their equatorial diameters at the same scale. Explorer sizes each planet independently. Textures and colors are artistic interpretations. Measurements follow the [NASA Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/). M km means million kilometers.

![Jupiter compared with Saturn](docs/compare.png)

## Mobile

Swipe the planet dock to find another world. Use the zoom buttons below the planet.

<img src="docs/mobile.png" width="300" alt="Orbit on a phone"> <img src="docs/lab-mobile.png" width="300" alt="Mobile launch lab">

## End-to-end tests

Free ports 5173–5179 first. Playwright starts and stops the seven servers.

```sh
npx playwright install chromium firefox webkit
npm run test:all
```

| Command | Coverage |
| --- | --- |
| `npm test` | Production build and Chromium preview suite |
| `npm run test:dev` | Chromium against seven dev servers |
| `npm run test:mixed` | Network, Signal and Lab tests with only the shell in dev, then only the remotes in dev |
| `npm run test:browsers` | Signal and Lab in Chromium, Firefox and WebKit against production builds |
| `npm run test:local` | Strict Chromium preview and dev suites using a local build of the plugin |

Run `SCREENSHOTS=1 npm test` to refresh the README images. Outage tests deliberately abort requests and produce federation runtime errors in the server logs.

### Test a plugin checkout

Build the sibling repository first. The local switch leaves the npm lockfile intact.

```sh
(cd ../mf-vite && pnpm build)
npm run test:local
ORBIT_LOCAL=1 STRICT_INIT=1 npm run test:mixed
```

### Network audit

The cold-start test visits Explorer and Compare without opening Lab. These pre-Signal Chromium measurements include fonts and Vite development modules. No optional remote was requested before opening Lab.

| Plugin build | Shell | Remotes | HTTP responses | Host init requests |
| --- | --- | --- | ---: | ---: |
| 9d6ef2a | preview | preview | 18 | 1 |
| 9d6ef2a | dev | dev | 40 | 2 |
| 49f45acc | preview | preview | 18 | 1 |
| 49f45acc | dev | dev | 39 | 1 |
| 49f45acc | dev | preview | 31 | 1 |
| 49f45acc | preview | dev | 26 | 1 |

The [Lab suite](tests/lab.spec.js) checks deferred requests, CSS delivery, nested URLs, remounting without new remote downloads, delayed responses, outage isolation and live updates across frameworks. For JSON traces run `npm run test:dev -- tests/network.spec.js tests/lab.spec.js tests/signal.spec.js --reporter=html`.

#### Duplicate host initialization request in development

The pinned [9d6ef2a build](https://pkg.pr.new/@module-federation/vite@9d6ef2a) can serve identical JavaScript under two URLs after removing inline source maps. The [network test](tests/network.spec.js) captures the initiators with Chromium DevTools Protocol.

| Initiator | URL prefix for the same hostAutoInit module |
| --- | --- |
| HTML entry proxy | `/@id/virtual:mf:` |
| loadRemote wrapper | `/@id/__x00__virtual:mf:` |

Production preview requests one hostInit chunk. The duplicate dev download does not establish that the federation runtime initialized twice.

The default test checks code equality and annotates the known duplicate. To reproduce the single-request assertion failure on the pinned version, run

```sh
STRICT_INIT=1 npm run test:dev -- -g 'trace host initialization'
```
