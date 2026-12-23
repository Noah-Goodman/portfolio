import { PixelGrid } from "./pixels";

const dots = (grid: PixelGrid, width: number, height: number) => {
  for (let y = 0; y < height; y += 2) for (let x = y % 4 === 0 ? 0 : 2; x < width; x += 4) grid.set(x, y, "#234a39");
};

/** A pixel picture icon on a golf-green field, shown until a project has its own image. */
export function drawPlaceholder() {
  const grid = new PixelGrid(64, 36, "var(--pine)");
  dots(grid, 64, 36);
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

/** The square version for the project cards. The icon is small and near the top, clear of the card's text. */
export function drawCardPlaceholder() {
  const grid = new PixelGrid(64, 64, "var(--pine)");
  dots(grid, 64, 64);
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
