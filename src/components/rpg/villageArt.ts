import { CELL, VILLAGE } from "@/data/village";

export const COLS = VILLAGE[0].length;
export const ROWS = VILLAGE.length;
export const MAP_W = COLS * CELL;
export const MAP_H = ROWS * CELL;

export function drawArt(art: string[], colors: Record<string, string>) {
  const canvas = document.createElement("canvas");
  canvas.width = art[0].length;
  canvas.height = art.length;
  const ctx = canvas.getContext("2d")!;
  art.forEach((row, y) =>
    [...row].forEach((letter, x) => {
      if (!colors[letter]) return;
      ctx.fillStyle = colors[letter];
      ctx.fillRect(x, y, 1, 1);
    }),
  );
  return canvas;
}
