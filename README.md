# Casello

Car rental at the toll booth. Pick two stations on the motorway, walk around the car in 3D, find the cheapest hour, then hold to unlock. Each step is a separate app, loaded at runtime with [Module Federation for Vite](https://github.com/module-federation/vite).

![A route from Torino to Napoli on the motorway map](docs/route.png)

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

## The apps

| App | Built with | Port | Delivered as |
| --- | --- | --- | --- |
| Shell | Mithril, Vite 8 | 5300 | Host, with `shareStrategy: "loaded-first"` |
| Garage | Mithril, Three.js, Vite 8 | 5301 | ES module, sharing the shell's Mithril |
| Map | Elm, Vite 8 | 5302 | Manifest under `/motorway/`, hashed entry |
| Pricing | TypeScript, Vite 7 | 5303 | Manifest, no interface of its own |
| Booking | Alpine.js, Vite 8 | 5304 | Manifest. Also a host: it loads Pricing itself |
| Key | No framework, Rspack | 5305 | Classic `var` container |
| Next pricing | Same source as Pricing | 5306 | Canary release |

They share one trip through [`@casello/trip`](packages/trip/src/store.ts). The shell provides it as a singleton and remotes consume it with `import: false`, because two copies would be two bookings.

## Things to try

**Change the pickup hour, then look at the car.** The sky follows the booking, and the headlights come on after dark. The cars have no model files: the garage builds them from the dimensions in [`packages/trip/src/cars`](packages/trip/src/cars).

![A grand tourer at nine in the evening](docs/garage-night.png)

**Find a cheaper hour.** The bars are quotes from the Pricing remote, which also calculates the total in the shell.

![Pickup hours with their prices, extras and the total](docs/dates.png)

**Switch to the next price list.** The checkbox under each view moves Pricing to its canary release after a reload. A small [runtime plugin](canary-plugin.ts) changes the entry in both hosts, so the shell and Booking always show the same price.

**Take the ticket.** Its barcode is real Code 39. Hold the button to unlock the car.

![A ticket with its barcode, next to the unlocked car](docs/key.png)

**Stop a remote.** Its exit closes and the rest of the site keeps working. The trip is kept, and **Try again** reopens the exit once the remote is back.

![The garage is closed while the other exits work](docs/outage.png)

## Tests

```sh
pnpm test            # unit tests, then production builds in Chromium
pnpm test:dev        # the same browser tests on the dev servers
pnpm test:browsers   # adds Firefox and WebKit
pnpm typecheck
pnpm screenshots     # refreshes docs/, after pnpm build
```

Run `pnpm exec playwright install` first if you have no Playwright browsers. The tests follow a trip through all the apps, compare prices between the two hosts, swap releases and cut off each remote in turn. Tests that need WebGL 2 are skipped where the browser has none.

## On a phone

<img src="docs/phone.png" alt="The garage at phone width" width="300">

Prices and cars are invented, and distances are approximate.
