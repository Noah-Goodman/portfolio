import { PixelGrid } from "./pixels";

/** A pixel picture icon on a golf-green field, shown until a project has its own image. */
export function drawPlaceholder() {
  const grid = new PixelGrid(64, 36, "var(--pine)");
  for (let y = 0; y < 36; y++) for (let x = y % 4 === 0 ? 0 : 2; x < 64; x += 4) if (y % 2 === 0) grid.set(x, y, "#234a39");
  grid.rect(19, 5, 26, 20, "var(--dark)");
  grid.rect(20, 6, 24, 18, "var(--cream)");
  grid.rect(22, 8, 20, 14, "#f6c890");
  grid.ellipse(36, 12, 2.5, 2.5, "#fff9e8");
  for (let x = 0; x < 20; x++) {
    const left = Math.max(0, 7 - Math.abs(x - 6));
    const right = Math.max(0, 5 - Math.abs(x - 14));
    const height = Math.max(left, right, 2);
    grid.rect(22 + x, 22 - height, 1, height, x < 11 ? "var(--grass)" : "var(--grass-light)");
  }
  return { width: 64, height: 36, paths: grid.paths() };
}
