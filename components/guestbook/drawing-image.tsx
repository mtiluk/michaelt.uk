import { drawingPaths, type Drawing } from "@/lib/guestbook/drawing";

/** The coloured cells, for an SVG whose view box is `DRAWING_SIZE` wide and tall. */
export default function DrawingImage({ drawing }: { drawing: Drawing }) {
  return drawingPaths(drawing).map(({ path, color }) => <path key={color} d={path} style={{ fill: color }} />);
}
