# Vetro

A padel match in 3D where every player is a separate app, loaded at runtime with [Module Federation for Vite](https://github.com/module-federation/vite). You can replace any of them in the middle of a rally. *Vetro* is Italian for glass, like the walls of the court.

The four starters are a homage to Alejandro Galán, Agustín Tapia, Paquito Navarro and Juan Lebrón.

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

**Read the game like a coach.** The rings show who hits and who comes next, the arrow where they run, and the striped area the space that nobody covers. **Tactics** switches it off.

**Change the camera and the turf.** The new colour spreads from the ball.

![Behind the glass, on terracotta](docs/glass.png)

![Behind the ball, on green](docs/ball.png)

**Replace somebody.** Click a name. The cards come from the manifests, and the code of a player is loaded only when you send them on.

![The bench](docs/bench.png)

**Open the report.** It shows where the ball lands, and plays every recent winner again.

![The match report](docs/report.png)

<img src="docs/phone.png" width="300" alt="The match on a phone">

Add `?match=29` to the address to get the match in the first picture. The same number and the same players always play the same match.

The court floats in a bay in the evening. Sky, sea and village are drawn by code, without any images or models.

## The apps

| App | Built with | Port | Federation setup |
| --- | --- | --- | --- |
| [Arena](arena) | Svelte, Vite 8 | 5700 | Host. Finds the players at runtime, and provides the federation runtime |
| [Stage](stage) | Three.js, Vite 8 | 5701 | Two exposes: the court and its sounds. Runs inside the arena's server in dev (`localRemotes`) |
| [Analyst](analyst) | React, Vite 8 | 5702 | Two exposes, `localRemotes` in dev, `chunkImportMap` in builds |
| [Galán](players/galan) | Vite 8 | 5711 | Relative base |
| [Paquito](players/paquito) | Vite 7 | 5712 | One major version behind |
| [Lebrón](players/lebron) | Rspack | 5713 | Script container in a Vite host |
| [Tapia](players/tapia) | Vite 8 | 5714 | Hashed entry under `/players/tapia/`, `chunkImportMap` |
| [Lampo](players/lampo) | Vite 8 | 5715 | Own federation runtime, without the parts it does not use |
| [Azzardo](players/azzardo) | webpack, plain JavaScript | 5716 | Not on the list: joins by address |

If a player does not answer, the next on the list plays. If their code does not load, a sparring partner from the arena takes the place.

## Write a player

A player exposes `./player`, one function that gets the situation and returns a shot:

```ts
export const player: Player = {
  play({ ball, rivals, stretch, random }) {
    if (ball.y > 1.85) return { shot: "remate", x: 3, depth: 6, pace: 0.9 };
    return { shot: "globo", x: random() * 6 - 3, depth: 8, pace: 0.3 };
  },
};
```

You always look towards the net, whichever side you play on. The types are in [`player.ts`](packages/court/src/player.ts). Name, hand and skills go in `mf-manifest.json`, as in [Galán's config](players/galan/vite.config.ts). A `kit` is optional: it sets the colours of the clothes and the racket. Everybody has the same total of talent to spend, and a wrong answer becomes a safe lob.

To add a player, put the address of the manifest in [`club.json`](arena/public/club.json), or invite them from the bench. Azzardo is at `http://localhost:5716/mf-manifest.json`. Players run with full access to the page, so invite only those you trust.

## The match

[`@vetro/court`](packages/court/src) has the rules, the physics and the score: golden point, tie-break, best of three sets. Between two touches only gravity acts on the ball, so its place at any moment is computed, not simulated. That is why the match can be moved back and forth.

The arena shares it as a singleton, and stage and analyst use `import: false`: with a second copy, picture and score would disagree. Pairs do not change ends, so that they are easier to follow.

## Names and brands

This is a fan demo. It has no connection with the players, or with adidas, Babolat and Wilson, and nobody sponsors it. The clothes only take some colours from the 2026 collections, and those of Galán are made up, the rackets are not the models the players use, and skills and playing styles are invented. Names and brands belong to their owners.

## Tests

```sh
pnpm test            # unit tests, then production builds in Chromium
pnpm test:dev        # the same browser tests on the dev servers
pnpm typecheck
pnpm screenshots     # takes the pictures on this page again
```

Browsers for the tests come from `pnpm exec playwright install`.
