const CREDITS = [
  ["un film di", "Sabina Dolfin"],
  ["con", "Agnese Rota  Irene Rota"],
  ["suono in presa diretta", "Elia Marchesin"],
] as const;

/** All the words of the film on one sheet: the title above, three credits below. */
export function sheet(family: string) {
  const canvas = Object.assign(document.createElement("canvas"), { width: 2048, height: 1712 });
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = "#fff";
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  // As wide as the picture allows, with whatever font there is.
  const title = "ALTA MAREA";
  pen.font = `400 200px "${family}", sans-serif`;
  const size = (200 * 1660) / pen.measureText(title).width;
  pen.font = `400 ${size}px "${family}", sans-serif`;
  pen.fillText(title, 1024, 428);
  CREDITS.forEach(([role, name], i) => {
    const y = 856 + 285 * (i + 0.5);
    pen.font = `400 30px "${family}", sans-serif`;
    pen.fillText(role, 1024, y - 48);
    pen.font = `400 58px "${family}", sans-serif`;
    pen.fillText(name, 1024, y + 26);
  });
  return canvas;
}
