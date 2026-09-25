/** Loads a font for drawing on a canvas. A film without its font is still a film. */
export async function font(family: string, url: string, weight = "400") {
  try {
    document.fonts.add(await new FontFace(family, `url("${url}")`, { weight }).load());
  } catch (error) {
    console.warn(`The font ${family} did not load`, error);
  }
}
