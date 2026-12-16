/** A drawing is one digit per cell, row by row: 0 for empty, or a place in `COLORS` counting from 1. */
export const DRAWING_SIZE = 32;
export type Drawing = string;

export const EMPTY = 0;
export const BLANK: Drawing = String(EMPTY).repeat(DRAWING_SIZE ** 2);

/** Entries remember the order, so only ever add to the end. */
export const COLORS = [
  { label: "Plain", value: "var(--text-highlight)" },
  { label: "Red", value: "#e5484d" },
  { label: "Orange", value: "#f0883e" },
  { label: "Yellow", value: "#f5d04c" },
  { label: "Green", value: "#5bb974" },
  { label: "Blue", value: "#4f9cf0" },
  { label: "Purple", value: "#a277e8" },
  { label: "Pink", value: "#ee86b7" },
] as const;

export const isBlank = (drawing: Drawing) => drawing === BLANK;
export const isDrawing = (value: unknown): value is Drawing => typeof value === "string" && /^[0-8]{1024}$/.test(value);

/** Colours every cell on the line between two points, so quick strokes have no gaps. */
export function drawLine(drawing: Drawing, from: [number, number], to: [number, number], color: number): Drawing {
  const cells = [...drawing];
  const steps = Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]), 1);
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(from[0] + ((to[0] - from[0]) * i) / steps);
    const y = Math.round(from[1] + ((to[1] - from[1]) * i) / steps);
    if (x < 0 || y < 0 || x >= DRAWING_SIZE || y >= DRAWING_SIZE) continue;
    cells[y * DRAWING_SIZE + x] = String(color);
  }
  return cells.join("");
}

/** The first entries had one colour on a 16×16 grid, saved as four hex digits per row. This doubles them up. */
export function upgradeDrawing(saved: string): Drawing {
  if (saved.length !== 64) return saved;
  return saved
    .match(/.{4}/g)!
    .map((row) => parseInt(row, 16).toString(2).padStart(16, "0").replace(/./g, "$&$&").repeat(2))
    .join("");
}

/** One SVG path per colour in cell units, with neighbouring cells in a row joined up. */
export function drawingPaths(drawing: Drawing) {
  const paths = COLORS.map(() => "");
  for (let y = 0; y < DRAWING_SIZE; y++) {
    for (let x = 0; x < DRAWING_SIZE; x++) {
      const row = y * DRAWING_SIZE;
      const cell = drawing[row + x];
      if (cell === String(EMPTY)) continue;
      const start = x;
      while (x + 1 < DRAWING_SIZE && drawing[row + x + 1] === cell) x++;
      paths[Number(cell) - 1] += `M${start} ${y}h${x - start + 1}v1H${start}z`;
    }
  }
  return paths.flatMap((path, i) => (path ? [{ path, color: COLORS[i].value }] : []));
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
        if (drawing[(y + dy) * DRAWING_SIZE + x + dx] !== String(EMPTY)) code |= dot;
      }));
      line += String.fromCharCode(code);
    }
    lines.push(line);
  }
  return lines.join("\n");
}
