import type { Card } from "../packages/court/src/card.ts";

type Source = { source(): string | Buffer };
type Compiler = {
  webpack: { Compilation: { PROCESS_ASSETS_STAGE_REPORT: number }; sources: { RawSource: new (text: string) => never } };
  hooks: {
    thisCompilation: {
      tap(name: string, run: (compilation: {
        hooks: { processAssets: { tap(options: { name: string; stage: number }, run: () => void): void } };
        updateAsset(file: string, update: (source: Source) => never): void;
      }) => void): void;
    };
  };
};

/** For Rspack and webpack: their hook for extra data does not reach mf-manifest.json, so the card is added at the end. */
export class CardPlugin {
  card: Card;

  constructor(card: Card) {
    this.card = card;
  }

  apply(compiler: unknown) {
    const { hooks, webpack } = compiler as Compiler;
    hooks.thisCompilation.tap("CardPlugin", (compilation) => {
      const stage = webpack.Compilation.PROCESS_ASSETS_STAGE_REPORT;
      compilation.hooks.processAssets.tap({ name: "CardPlugin", stage }, () => {
        compilation.updateAsset("mf-manifest.json", (manifest) => {
          const content = JSON.parse(manifest.source().toString());
          return new webpack.sources.RawSource(JSON.stringify({ ...content, player: this.card }));
        });
      });
    });
  }
}
