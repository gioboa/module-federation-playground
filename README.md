# Colossi

A boss rush against giant toys. Every giant is a separate app, loaded at runtime with [Module Federation for Vite](https://github.com/module-federation/vite). Beat one and you load its weapon too, to use against the next.

![Girandola, a giant pinwheel, with her name on a ring around her](docs/girandola.png)

## Run it

You need Node 22.18 or later and pnpm.

```sh
pnpm install
pnpm dev
```

Open <http://localhost:5500>. For production builds, use `pnpm build && pnpm preview`.

The federation plugin is a preview build of its main branch, set in [`pnpm-workspace.yaml`](pnpm-workspace.yaml).

## Play

You are the spinning top. It shoots by itself, so all you do is move and dash.

| | Move | Dash |
| --- | --- | --- |
| Keyboard | Arrows or WASD | Space or Shift |
| Touch or mouse | Drag anywhere | Second finger, or a quick second tap |
| Gamepad | Left stick | A |

Only the white dot in the middle of the top can be hit, and nothing hurts you while you dash. Bullets that just miss you are worth points.

**Assist** makes you invulnerable and your shots stronger.

![Rings of notes from Carillon, the music box](docs/fight.png)

## The giants

| Giant | What it does | What it leaves behind |
| --- | --- | --- |
| Girandola | Spirals that change direction | Paper blades, which swing across each other |
| Carillon | Rings on the beat of the music | Echo, notes that find their target |
| Domino | Walls with a gap, and tiles that fall on you | Double six, twelve heavy shots at once |
| Orologio | Hands that sweep the arena, and frozen time | Second hand, a fast thin stream |
| Specchio | Fires your own weapon at you | Reflection, shots with a twin |

Specchio comes when you have beaten the other four.

![Domino, with the weapons of the beaten giants on the left](docs/domino.png)

![The name of the giant falls from the sky](docs/intro.png)

![A beaten giant leaves its weapon](docs/toppled.png)

<img src="docs/phone.png" width="300" alt="Specchio on a phone">

## The apps

| App | Built with | Port | Federation setup |
| --- | --- | --- | --- |
| [Stage](stage) | Three.js, Vite 8 | 5500 | Host without any `remotes`. Provides Three.js and the federation runtime |
| [Girandola](giants/girandola) | Vite 8 | 5501 | `import: false` for Three.js, `externalRuntime` |
| [Carillon](giants/carillon) | GLSL files, Vite 8 | 5502 | Hashed entry under `/toys/` |
| [Domino](giants/domino) | Rspack | 5503 | Script container that uses the Three.js of a Vite host |
| [Orologio](giants/orologio) | Vite 7 | 5504 | Same setup as Girandola, one Vite version older |
| [Specchio](giants/specchio) | Vite 8 | 5505 | Remote and host: it imports the weapons of the others |
| [HUD](apps/hud) | Svelte, Vite 8 | 5506 | Shares only the game state |
| [Title](apps/title) | Vue, Vite 8 | 5507 | Own config file |
| [Orchestra](apps/orchestra) | Web Audio, Vite 8 | 5508 | `disableRemote` and `disableShared`. Loaded with your first key or tap |

## How a giant joins

A giant exposes two modules. `./giant` exports its music and a `create()` function, and `./weapon` exports what it leaves behind. The types are in [`giant.ts`](packages/arena/src/giant.ts).

Attacks are generators that yield how long to wait:

```ts
function* breeze(fight: Fight): Script {
  for (let i = 0; i < 42; i++) {
    fight.ring(4, { angle: i * 0.145, speed: 4.4 });
    yield 0.1;
  }
}
```

Its name and colours are in `mf-manifest.json`, so the arena changes colour before any of the giant's code is loaded.

To add a giant, put the address of its manifest in [`roster.json`](stage/public/roster.json), or press **Summon** in the game and paste it. A giant runs with full access to the page, so summon only those you trust.

If a giant does not answer, the others can still be played, and **Call again** retries it.

## Tests

```sh
pnpm test            # unit tests, then production builds in Chromium
pnpm test:dev        # the same browser tests on the dev servers
pnpm typecheck
pnpm screenshots     # takes the pictures on this page again
```

The unit tests include [a bot](stage/test/bot.ts) that fights every giant with the real rules. It has to win when it dodges, and lose when it stands still.

Browsers for the tests come from `pnpm exec playwright install`.
