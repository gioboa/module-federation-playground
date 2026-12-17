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
