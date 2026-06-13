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

