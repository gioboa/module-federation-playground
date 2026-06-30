/** Turns SVG markup into an image URL, so scripts inside it can never run. */
export const picture = (svg: string) =>
  `data:image/svg+xml,${encodeURIComponent(svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '))}`;
