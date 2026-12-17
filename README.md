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

## What to try

**Pull the line at the bottom.** It is the height of the ball during the rally. The match goes back to the moment you choose, and you can watch it at half or a fifth of the speed.

**Wait for the end of a point.** The camera walks around the court while the whole rally hangs in the air as a drawing.

![The path of every shot in a rally, drawn over the court](docs/drawing.png)

**Change the camera and the turf.** The new colour spreads from the ball.

![Behind the glass, on terracotta](docs/glass.png)

![Behind the ball, on green](docs/ball.png)

**Replace somebody.** Click a name. The cards come from the manifests, and the code of a player is loaded only when you send them on.

![The bench](docs/bench.png)

**Open the report.** It shows where the ball lands, and plays every recent winner again.

![The match report](docs/report.png)

<img src="docs/phone.png" width="300" alt="The match on a phone">

Add `?match=29` to the address to get the match in the first picture. The same number and the same players always play the same match.

## The apps

| App | Built with | Port | Federation setup |
| --- | --- | --- | --- |
| [Arena](arena) | Svelte, Vite 8 | 5700 | Host. Finds the players at runtime, and provides the federation runtime |
| [Stage](stage) | Three.js, Vite 8 | 5701 | Two exposes: the court and its sounds. Runs inside the arena's server in dev (`localRemotes`) |
| [Analyst](analyst) | React, Vite 8 | 5702 | Two exposes, `localRemotes` in dev, `chunkImportMap` in builds |
| [Muro](players/muro) | Vite 8 | 5711 | Relative base |
| [Zurda](players/zurda) | Vite 7 | 5712 | One major version behind |
| [Cannone](players/cannone) | Rspack | 5713 | Script container in a Vite host |
| [Volpe](players/volpe) | Vite 8 | 5714 | Hashed entry under `/players/volpe/`, `chunkImportMap` |
| [Lampo](players/lampo) | Vite 8 | 5715 | Own federation runtime, without the parts it does not use |
| [Azzardo](players/azzardo) | webpack, plain JavaScript | 5716 | Not on the list: joins by address |

If a player does not answer, the next on the list plays. If their code does not load, a sparring partner from the arena takes the place.
