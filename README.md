# Controcampo

The website of a cinema with one screen. Every film draws its own opening titles, and is a separate app loaded at runtime with [Module Federation for Vite](https://github.com/module-federation/vite). Choose a showtime and the picture becomes the screen of the auditorium, where you can try the view from each seat.

![Meridiana: the sun sets behind the name of the film](docs/meridiana.png)

## Run it

You need Node 22.18 or later and pnpm.

```sh
pnpm install
pnpm dev
```

Open <http://localhost:5600>. For production builds, use `pnpm build && pnpm preview`.

The federation plugin is a preview build of its main branch, set in [`pnpm-workspace.yaml`](pnpm-workspace.yaml).

## A visit

**The foyer.** The titles run at the top. The strip below them shows real frames of the film. Drag it to move through time.

![Linea 9: the route of a metro line turns out to be a 9](docs/linea-9.png)

![Alta marea: the tide rises over the name](docs/alta-marea.png)

![Contrappunto: twelve bars for twelve letters](docs/contrappunto.png)

**The auditorium.** The camera starts exactly where the picture was, then backs away until the room is around it. The film lights the walls and the seats with its own colours.

![The auditorium, seen from the last row](docs/room.png)

**Your seat.** Click a seat in the room or on the plan to sit there. You see the film from that place, with the people who are in front of you.

![The view from row E](docs/seat.png)

**The ticket.** It keeps the frame that was on the screen when you bought it. This is a demo, so no money moves.

![A ticket with a frame of the film](docs/ticket.png)

<img src="docs/phone.png" width="300" alt="The box office on a phone">

## The apps

| App | Built with | Port | Federation setup |
| --- | --- | --- | --- |
| [Foyer](foyer) | React, Vite 8 | 5600 | Host. Finds the films at runtime, and provides the federation runtime |
| [Room](room) | Three.js, Vite 8 | 5606 | Runs inside the foyer's server in dev (`localRemotes`) |
| [Box office](boxoffice) | Vue, Vite 8 | 5607 | Two exposes, `localRemotes` in dev, `chunkImportMap` in builds |
| [Meridiana](films/meridiana) | Canvas, Vite 8 | 5601 | Relative base for its font |
| [Linea 9](films/linea9) | Canvas, Vite 7 | 5602 | Same setup, one Vite version older |
| [Alta marea](films/altamarea) | WebGL, Vite 8 | 5603 | Hashed entry under `/films/altamarea/` |
| [Contrappunto](films/contrappunto) | Canvas, Rspack | 5604 | Script container in a Vite host |
| [Polvere](films/polvere) | Canvas, Vite 8 | 5605 | Not on the programme: loaded by address |

## How a film joins

A film exposes `./titles`. Its pictures depend only on the time, so the same code draws the large picture, the strip and the screen of the auditorium:

```ts
export const titles: Titles = {
  seconds: 24,
  prepare: () => font("Meridiana Bodoni", bodoni),
  print(canvas) {
    return { draw: (seconds) => draw(canvas, seconds), dispose() {} };
  },
};
```

Title, director, colours and the rest are in `mf-manifest.json`, so the page is complete before any of the film's code is loaded.

To add a film, put the address of its manifest in [`programme.json`](foyer/public/programme.json). To see one without adding it, open **Private screening** and paste the address. Polvere is at `http://localhost:5605/mf-manifest.json`. A film runs with full access to the page, so open only films you trust.

Clock and booking live in [`@controcampo/projector`](packages/projector/src/index.ts). The foyer provides it as a singleton and the others use `import: false`, because a second clock would run out of sync.

## Tests

```sh
pnpm test            # unit tests, then production builds in Chromium
pnpm test:dev        # the same browser tests on the dev servers
pnpm typecheck
pnpm screenshots     # takes the pictures on this page again
```

Browsers for the tests come from `pnpm exec playwright install`.
