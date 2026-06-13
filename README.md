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

