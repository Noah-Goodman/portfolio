import { PixelGrid } from "./pixels";

/**
 * A pixel picture icon on a golf-green field, shown on a project card until it has its own image. The icon is small and near
 * the top, clear of the card's text.
 */
export function drawPlaceholder() {
  const grid = new PixelGrid(64, 64, "var(--pine)");
  for (let y = 0; y < 64; y += 2) for (let x = y % 4 === 0 ? 0 : 2; x < 64; x += 4) grid.set(x, y, "#234a39");
  grid.rect(23, 3, 18, 14, "var(--dark)");
  grid.rect(24, 4, 16, 12, "var(--cream)");
  grid.rect(25, 5, 14, 10, "#f6c890");
  grid.rect(34, 7, 3, 3, "#fff9e8");
  for (let x = 0; x < 14; x++) {
    const left = Math.max(0, 5 - Math.abs(x - 4));
    const right = Math.max(0, 3 - Math.abs(x - 10));
    const height = Math.max(left, right, 1);
    grid.rect(25 + x, 15 - height, 1, height, x < 8 ? "var(--grass)" : "var(--grass-light)");
  }
  return { width: 64, height: 64, paths: grid.paths() };
}
