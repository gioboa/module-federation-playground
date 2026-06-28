# Passaggio

A ride across town, from request to receipt. Search for a place or tap the map, choose a car, watch the driver come to you, then rate the trip. The map, the ride panel, the 3D car, the prices and the receipt are separate apps, loaded at runtime with [Module Federation for Vite](https://github.com/module-federation/vite).

![A route from Stazione Centrale to Porto Vecchio, with four kinds of ride](docs/choose.png)

## Run it

You need Node 22.18 or later and pnpm. The federation plugin comes from a sibling checkout, to test its latest changes:

```sh
git clone https://github.com/module-federation/vite ../mf-vite
pnpm --dir ../mf-vite install
pnpm --dir ../mf-vite build

pnpm install
pnpm dev
```

Open <http://localhost:5300>. For production builds, use `pnpm build && pnpm preview`.

To use the published plugin instead, remove `overrides` from [`pnpm-workspace.yaml`](pnpm-workspace.yaml) and install again. After rebuilding `../mf-vite`, run `pnpm install --force` to pick up the changes.

## Follow a ride

Choose where to go. The panel compares fares while the camera frames the route. The car next to it is built in code from its dimensions, and its headlights are on if it is dark where you are.

Once a driver accepts, the car changes to theirs. It drives to you in real time, with one simulated minute every two seconds.

![The driver is two minutes away](docs/arriving.png)

Give the driver your PIN and get in. The camera follows what is left of the route.

![On the way to Porto Vecchio](docs/riding.png)

At the end, leave a rating and a tip.

![The receipt, with stars, tip and fare](docs/receipt.png)

You can reload at any point. The ride is worked out from [timestamps](packages/ride/src/timeline.ts), so it continues where it should be by then.

## The apps

| App | Built with | Port | Delivered as |
| --- | --- | --- | --- |
| Shell | Mithril, Vite 8 | 5300 | Host, with `shareStrategy: "loaded-first"` |
| Garage | Mithril, Three.js, Vite 8 | 5301 | ES module, sharing the shell's Mithril |
| Map | Elm, Vite 8 | 5302 | Manifest under `/city/`, hashed entry |
| Pricing | TypeScript, Vite 7 | 5303 | Manifest, no interface of its own |
| Panel | Alpine.js, Vite 8 | 5304 | Manifest. Also a host: it loads Pricing itself |
| Receipt | No framework, Rspack | 5305 | Classic `var` container |
| Next pricing | Same source as Pricing | 5306 | Canary release |

They share one ride through [`@passaggio/ride`](packages/ride/src/store.ts). The shell provides it as a singleton and remotes consume it with `import: false`, because two copies would be two rides.

The garage and the receipt load only when the ride needs them. If a remote is down, the rest carries on and **Try again** brings it back.

The checkbox under the panel moves Pricing to its canary release after a reload. A small [runtime plugin](canary-plugin.ts) changes the entry in both hosts, so the panel and the receipt always agree.

## Tests

```sh
pnpm test            # unit tests, then production builds in Chromium
pnpm test:dev        # the same browser tests on the dev servers
pnpm test:browsers   # adds Firefox and WebKit
pnpm typecheck
pnpm screenshots     # refreshes docs/, after pnpm build
```

Run `pnpm exec playwright install` first if you have no Playwright browsers. The browser tests control the clock, so a whole ride takes a few seconds. They also reload halfway, swap pricing releases and cut off each remote in turn.

## On a phone

<img src="docs/phone.png" alt="Choosing a ride at phone width" width="300">

The city, its drivers and its prices are invented.
