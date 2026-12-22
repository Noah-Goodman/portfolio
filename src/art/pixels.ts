export type Cell = readonly [number, number];

export function random(seed: number) {
  return () => {
    seed |= 0;
    seed = seed + 0x6d2b79f5 | 0;
    let n = Math.imul(seed ^ seed >>> 15, 1 | seed);
    n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n;
    return ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}

/** A small character grid that turns into one compact SVG path per color. */
export class PixelGrid {
  cells: (string | null)[];
  constructor(readonly width: number, readonly height: number, fill: string | null = null) {
    this.cells = new Array(width * height).fill(fill);
  }
  get(x: number, y: number) {
    return x < 0 || y < 0 || x >= this.width || y >= this.height ? null : this.cells[y * this.width + x]!;
  }
  set(x: number, y: number, color: string) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.width && y < this.height) this.cells[y * this.width + x] = color;
  }
  rect(x: number, y: number, width: number, height: number, color: string) {
    for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) this.set(x + i, y + j, color);
  }
  /** Fills an ellipse centered on a cell. */
  ellipse(cx: number, cy: number, rx: number, ry: number, color: string) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.set(x, y, color);
      }
    }
  }
  /** Draws a line with a square brush. */
  line([ax, ay]: Cell, [bx, by]: Cell, size: number, color: string) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 2));
    const offset = (size - 1) / 2;
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(ax + (bx - ax) * i / steps - offset);
      const y = Math.round(ay + (by - ay) * i / steps - offset);
      this.rect(x, y, size, size, color);
    }
  }
  /** Surrounds every filled cell with an outline, leaving diagonal corners open. */
  outline(color: string) {
    const edge: number[] = [];
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.get(x, y)) continue;
        if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) edge.push(y * this.width + x);
      }
    }
    edge.forEach((index) => { this.cells[index] = color; });
  }
  paths() {
    const result = new Map<string, string>();
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width;) {
        const color = this.get(x, y);
        let end = x + 1;
        while (end < this.width && this.get(end, y) === color) end++;
        if (color) result.set(color, `${result.get(color) ?? ""}M${x} ${y}h${end - x}v1h-${end - x}z`);
        x = end;
      }
    }
    return [...result].map(([fill, d]) => ({ fill, d }));
  }
}
