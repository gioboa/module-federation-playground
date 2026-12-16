# Vetro

A padel match in 3D where every player is a separate app, loaded at runtime with [Module Federation for Vite](https://github.com/module-federation/vite). You can replace any of them in the middle of a rally. *Vetro* is Italian for glass, like the walls of the court.

![A smash comes back from the glass, which ripples where the ball hit it](docs/court.png)

## Run it

You need Node 22.18 or later and pnpm.

```sh
pnpm install
pnpm dev
```

Open <http://localhost:5700>. For production builds, use `pnpm build && pnpm preview`.

The federation plugin is a preview build of its main branch, set in [`pnpm-workspace.yaml`](pnpm-workspace.yaml).
