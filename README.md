# Bancarelle

A street market where every stall is a separate app. The street knows only the addresses of their manifests, and loads each stall with [Module Federation for Vite](https://github.com/module-federation/vite) as you walk up to it.

![Two stalls, Terra and Lume, under a string of paper lanterns](docs/street.png)

## Run it

You need Node 22.18 or later and pnpm.

```sh
pnpm install
pnpm dev
```

Open <http://localhost:5400>. For production builds, use `pnpm build && pnpm preview`.

## Around the market

**Terra** sells vases. Drag the clay on the wheel to shape one; the more clay, the higher the price.

**Lume** sells paper lanterns. The ones in your basket hang across the street.

**Solco** sells records with sixteen beats. Play one, change its notes while it turns, and buy your own version.

![A record playing, with its tune on a grid](docs/solco.png)

**Frutta** sells fruit by weight. Drag the sun to change the time: after noon the prices fall, down to half at 14:00.

![Peaches on the scale at 13:12, 30% off](docs/frutta.png)

**Fiori** is not in the market's directory. Call the florist from the free pitch at the end of the street, or paste the address of any other stall there.

![The florist on the free pitch, with a bouquet](docs/fiori.png)

Buying from three stalls or more earns a discount on everything. The basket is shared between tabs. Paying is only a demo.

![The receipt, with a 15% street discount](docs/till.png)

On a phone, you see one stall at a time.

<img src="docs/phone.png" width="300" alt="The Lume stall on a phone">

## The apps

| App | Built with | Port | Federation setup |
| --- | --- | --- | --- |
| [Street](street) | TypeScript, Vite 8 | 5400 | Host without any `remotes`: it registers them at runtime. `loaded-first` |
| [Terra](stalls/terra) | React, Three.js, Vite 8 | 5401 | Shadow root with a `?url` stylesheet, relative base |
| [Lume](stalls/lume) | Vue, Vite 8 | 5402 | Own config file, hashed entry under `/lume/`, two exposes |
| [Solco](stalls/solco) | Svelte, Vite 8 | 5403 | Shares only the market package |
| [Frutta](stalls/frutta) | Solid, Vite 7 | 5404 | Remote and host: it imports Offers |
| [Fiori](stalls/fiori) | Lit, Vite 8 | 5405 | Joins at runtime, by address |
| [Offers](services/offers) | TypeScript, Vite 8 | 5406 | Functions only, with `disableRemote` and `disableShared` |
| [Cassa](services/cassa) | React, Rspack | 5407 | The till. Shares React with Terra, and imports Offers |

## How a stall gets on the street

Each stall describes itself in its `mf-manifest.json`, through the `additionalData` hook:

```ts
manifest: {
  additionalData: writeSign({
    title: "Fiori",
    trade: "Bouquets, one stem at a time.",
    color: "#d8548f",
    ink: "#711d45",
  }),
},
```

1. The street fetches the manifests listed in [`market.json`](street/public/market.json). The sign is enough to put up the awning, with the shutter down.
2. When you get close, it loads `./stall` and calls `mount(element)`. The shutter goes up.
3. If the sign has an `overhead`, that module is mounted above the street. This is how Lume hangs its lanterns.

If a stall does not answer, its shutter stays down and the others work as usual. **Knock again** retries it.

Basket and clock live in [`@bancarelle/market`](packages/market/src/index.ts). The street provides it as a singleton and the others use `import: false`, because a second copy would be a second basket.

A stall runs with full access to the page, so only invite addresses that you trust.

## Tests

```sh
pnpm test            # unit tests, then production builds in Chromium
pnpm test:dev        # the same browser tests on the dev servers
pnpm test:browsers   # production builds in Chromium, Firefox and WebKit
pnpm typecheck
pnpm screenshots     # takes the pictures on this page again
```

Browsers for the tests come from `pnpm exec playwright install`.

## Two things to know in dev

- `disableShared` and `disableRemote` are on only in builds. In dev, Vite puts these flags on the window, where they switch off sharing in the other remotes too.
- Terra does without the React plugin. Fast refresh needs a script in the host page, and the street has no React.
