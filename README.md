# Vetro

A padel match in 3D where every player is a separate app, loaded at runtime with [Module Federation for Vite](https://github.com/module-federation/vite). You can replace any of them in the middle of a rally. *Vetro* is Italian for glass, like the walls of the court.

The four starters are a homage to Alejandro Galán, Agustín Tapia, Paquito Navarro and Juan Lebrón.

![A smash leaves the court over the side wall, and the rally stays in the air as a drawing](docs/court.png)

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

**Look at the strokes in slow motion.** Every shot has its own swing: a volley stays short, a lob follows the ball up, a víbora goes around it. Hard smashes leave a hot trail, and may fly out of the court *por tres* or *por cuatro*. Players keep their eyes on the ball, lunge for what is far away, and celebrate with their partner.

**Change the camera and the turf.** The new colour spreads from the ball.

![Behind the glass, on terracotta](docs/glass.png)

![Behind the ball, on green](docs/ball.png)

**Replace somebody.** Click a name. The cards come from the manifests, and the code of a player is loaded only when you send them on.

![The bench](docs/bench.png)

**Take a point home.** **Video** plays the last point again and downloads it, with names, score and sounds: MP4 where the browser can write it, WebM elsewhere. It keeps the camera, the place and the speed you choose, and you can change the camera while it records.

**Open the report.** It shows where the ball lands, and plays every recent winner again.

![The match report](docs/report.png)

<img src="docs/phone.png" width="300" alt="The match on a phone">

Add `?match=53` to the address to get the match in the first picture. The same number and the same players always play the same match.

**Travel.** The match goes on while the place around it changes: a bay in the evening, a square in Seville at noon, a street of painted houses in Buenos Aires at night, the hills of Rio and, because nobody has played there yet, the Moon. After a point, the people jump.

![Seville](docs/seville.png)

![Buenos Aires](docs/buenos-aires.png)

![Rio](docs/rio.png)

![The Moon](docs/moon.png)

Everything is drawn by code, without any images or models. Add `&place=moon` to the address to start there (`bay`, `seville`, `boca`, `rio` or `moon`).

## The apps

| App | Built with | Port | Federation setup |
| --- | --- | --- | --- |
| [Arena](arena) | Svelte, Vite 8 | 5700 | Host. Finds the players at runtime, and provides the federation runtime |
| [Stage](stage) | Three.js, Vite 8 | 5701 | Three exposes: the court, its sounds and the video recorder, which loads when somebody asks for it. Runs inside the arena's server in dev (`localRemotes`) |
| [Venues](venues) | Three.js, Vite 8 | 5703 | One expose for each place, about 5 kB, loaded on demand. Uses the Three.js of the stage (`import: false`) |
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

## Build a place

A place exposes its light, its floor and a `build()` that returns what stands on the ground and the sky. The types are in [`venue.ts`](packages/court/src/venue.ts), and [`kit.ts`](venues/src/kit.ts) has sky, sea, people, palms and lamps. Add the file to the `exposes` in [`venues/vite.config.ts`](venues/vite.config.ts) and to the list in [`places.ts`](arena/src/places.ts).

## The match

[`@vetro/court`](packages/court/src) has the rules, the physics and the score: golden point, tie-break, best of three sets. A ball may brush the tape and drop on the other side, a serve that does so is repeated, and sidespin makes the ball jump when it bounces. Between two touches only gravity acts on the ball, so its place at any moment is computed, not simulated. That is why the match can be moved back and forth.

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
