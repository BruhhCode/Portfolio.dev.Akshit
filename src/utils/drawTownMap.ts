import { BUILDINGS, TILE_ROWS, type RoofColor } from "@/data/worldData";

const TILE: Record<string, string> = {
  "=": "#e9cf94",
  "~": "#5aa9e6",
  k: "#b07a45",
  T: "#2f7d4a",
  f: "#f4f1e6",
  M: "#f2c14e",
  S: "#4b4f66",
  w: "#9a968d",
  r: "#9a968d",
  b: "#3a8f45",
  g: "#5aa646",
};
const ROOF: Record<RoofColor, string> = {
  red: "#c4392e",
  blue: "#2f62b3",
  green: "#3c9a4f",
  orange: "#e07a2f",
  teal: "#2fa39a",
};

/** Paint the town as a flat map, `px` canvas pixels per tile. Buildings show their roof colour. */
export function drawTownMap(g: CanvasRenderingContext2D, px: number): void {
  TILE_ROWS.forEach((row, y) =>
    [...row].forEach((c, x) => {
      g.fillStyle = TILE[c] ?? "#7cc55a";
      g.fillRect(x * px, y * px, px, px);
    }),
  );
  for (const b of BUILDINGS) {
    g.fillStyle = ROOF[b.roof];
    g.fillRect(b.x * px, b.y * px, b.w * px, b.d * px);
    g.fillStyle = "#3a2a1a";
    g.fillRect(
      b.door.x * px + px * 0.25,
      b.door.y * px + px * 0.4,
      px * 0.5,
      px * 0.6,
    );
  }
}
