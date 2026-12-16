/** Drawings are one colour on a 16×16 grid: one number per row, one bit per cell, leftmost cell highest. */
export const DRAWING_SIZE = 16;
export type Drawing = readonly number[];

export const BLANK: Drawing = Array(DRAWING_SIZE).fill(0);

const bit = (x: number) => 1 << (DRAWING_SIZE - 1 - x);

export const isFilled = (drawing: Drawing, x: number, y: number) => (drawing[y] & bit(x)) !== 0;
export const isBlank = (drawing: Drawing) => drawing.every((row) => row === 0);

/** Sets every cell on the line between two points, so quick strokes have no gaps. */
export function drawLine(drawing: Drawing, from: [number, number], to: [number, number], fill: boolean): Drawing {
  const rows = [...drawing];
  const steps = Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]), 1);
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(from[0] + ((to[0] - from[0]) * i) / steps);
    const y = Math.round(from[1] + ((to[1] - from[1]) * i) / steps);
    if (x < 0 || y < 0 || x >= DRAWING_SIZE || y >= DRAWING_SIZE) continue;
    rows[y] = fill ? rows[y] | bit(x) : rows[y] & ~bit(x);
  }
  return rows;
}

export const encodeDrawing = (drawing: Drawing) =>
  drawing.map((row) => row.toString(16).padStart(DRAWING_SIZE / 4, "0")).join("");

export const isEncodedDrawing = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f]{64}$/.test(value);

export const decodeDrawing = (hex: string): Drawing => hex.match(/.{4}/g)!.map((row) => parseInt(row, 16));

/** An SVG path in cell units, with neighbouring cells in a row joined up. */
export function drawingPath(drawing: Drawing) {
  let path = "";
  for (let y = 0; y < DRAWING_SIZE; y++) {
    for (let x = 0; x < DRAWING_SIZE; x++) {
      if (!isFilled(drawing, x, y)) continue;
      const start = x;
      while (x + 1 < DRAWING_SIZE && isFilled(drawing, x + 1, y)) x++;
      path += `M${start} ${y}h${x - start + 1}v1H${start}z`;
    }
  }
  return path;
}

/** Braille dots are two wide and four tall, which makes a small picture out of plain text. */
export function drawingToBraille(drawing: Drawing) {
  const dots = [[0x01, 0x08], [0x02, 0x10], [0x04, 0x20], [0x40, 0x80]];
  const lines: string[] = [];
  for (let y = 0; y < DRAWING_SIZE; y += 4) {
    let line = "";
    for (let x = 0; x < DRAWING_SIZE; x += 2) {
      let code = 0x2800;
      dots.forEach((pair, dy) => pair.forEach((dot, dx) => {
        if (isFilled(drawing, x + dx, y + dy)) code |= dot;
      }));
      line += String.fromCharCode(code);
    }
    lines.push(line);
  }
  return lines.join("\n");
}
