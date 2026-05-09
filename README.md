# Voltage

A modular synthesizer in the browser where every unit in the rack is a separate app, loaded at runtime with [Module Federation for Vite](https://github.com/module-federation/vite). Patch cables carry real Web Audio signals between React, Vue, Svelte, Solid, Lit and a WebGL shader.

![The Night shift patch playing](docs/night-shift.png)

## Run it

Needs Node 22.18 or later and pnpm.

```sh
pnpm install
pnpm dev
```

Open <http://localhost:5200> and press **Play**. For production builds, use `pnpm build && pnpm preview`.

- Drag from one jack to another to patch a cable. Pull a plug out of an input to move it.
- With the keyboard, press Enter on a jack, then Enter on another. Delete unplugs, Escape cancels.
- Drag a knob up or down, holding Shift for fine control. Double-click to reset it.
- **Copy link** puts the whole patch in the URL: units, knobs, notes and cables.

Any output fits any input. Feed the Lorenz attractor into an oscillator's pitch and the rack plays itself:

![The Strange weather patch, driven by chaos](docs/strange-weather.png)

## The units

The host build knows no remotes. It reads [`rack.json`](host/public/rack.json), registers what it finds and loads a unit when it is first added. To move a remote, edit that file. The host needs no rebuild.

| Unit | Built with | Port | Delivered as |
| --- | --- | --- | --- |
| Steps | React, Vite 8 | 5201 | ES module `remoteEntry.js` |
| Voice | Vue, Vite 8 | 5202 | Manifest under `/units/voice/`, hashed entry |
| Drums | Svelte, Vite 8 | 5203 | Manifest with a custom name, relative base |
| Echo | Solid, Vite 8 | 5204 | Default `mf-manifest.json`, panel in a shadow root |
| Chaos | Lit, Vite 7 | 5205 | ES module entry, plus an AudioWorklet from its own origin |
| Scope | WebGL 2, Rspack | 5206 | Classic `var` container |

Each remote exposes `./module`, which implements the small [`UnitFactory`](core/src/contract.ts) contract: create audio nodes, name the jacks, mount a panel, save state. The host draws the jacks and cables and never touches a framework.

`@voltage/core` holds the contract, the knob element and the clock. The clock is plain module state, so two copies would mean two tempos. The host provides it as a singleton, and remotes consume it with `import: false`.

## When a remote is down

The rest keeps playing. The missing unit holds its place, settings and cables until **Try again** succeeds.

![Echo is offline and the other units keep working](docs/outage.png)

## Tests

```sh
pnpm test            # production builds in Chromium
pnpm test:dev        # the same tests against the dev servers
pnpm test:browsers   # adds Firefox and WebKit
pnpm typecheck
pnpm screenshots     # refreshes docs/, after pnpm build
```

Run `pnpm exec playwright install` first if you have no Playwright browsers. The tests patch cables and check the output meter, compare the React and Svelte playheads, cut remotes off mid-session and open hostile links. Tests that need sound or WebGL 2 are skipped in browsers that lack them, such as headless Firefox on a machine without a sound device.

## On a phone

<img src="docs/phone.png" alt="Voltage at phone width" width="300">
