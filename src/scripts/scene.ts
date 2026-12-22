import { random } from "../art/pixels";

/** CSS pixels per scene pixel. */
export const SCENE_PIXEL = 4;

type SceneOptions = { horizon: number; teeX: number; teeY: number; tee?: boolean };

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const SKY = ["#f8f1d9", "#f7dfb6", "#f6c890", "#f4a86c", "#f1844d"];
const DIGITS: Record<string, string> = {
  "0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "3": "111001111001111", "5": "111100111001111",
};

/** Paints the driving range at one canvas pixel per scene pixel. Positions are in CSS pixels. */
export function paintScene(element: HTMLCanvasElement, width: number, height: number, options: SceneOptions) {
  const w = Math.ceil(width / SCENE_PIXEL);
  const h = Math.ceil(height / SCENE_PIXEL);
  // Narrow scenes sit behind the introduction, so they keep fewer details.
  const narrow = w <= 215;
  const horizon = Math.round(options.horizon / SCENE_PIXEL);
  const teeX = Math.round(options.teeX / SCENE_PIXEL);
  const teeY = Math.round(options.teeY / SCENE_PIXEL);
  element.width = w;
  element.height = h;
  const c = element.getContext("2d")!;
  const styles = getComputedStyle(element);
  const color = (name: string) => styles.getPropertyValue(name).trim();
  const [dark, pine, grass, light, lime, cream, orange] = ["--dark", "--pine", "--grass", "--grass-light", "--lime", "--cream", "--orange"].map(color) as [string, string, string, string, string, string, string];
  const rect = (x: number, y: number, rw: number, rh: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect(Math.round(x), Math.round(y), rw, rh);
  };
  const blob = (cx: number, cy: number, rx: number, ry: number, fill: string) => {
    for (let y = -Math.ceil(ry); y <= ry; y++) {
      const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2)));
      if (half > 0) rect(cx - half, cy + y, half * 2, 1, fill);
    }
  };

  // Sky: flat bands joined by an ordered dither.
  for (let y = 0; y < horizon; y++) {
    const level = y / horizon * (SKY.length - 1);
    const band = Math.min(SKY.length - 2, Math.floor(level));
    const blend = Math.max(0, Math.min(1, (level - band - .3) / .4));
    rect(0, y, w, 1, SKY[band]!);
    if (blend === 0) continue;
    c.fillStyle = SKY[band + 1]!;
    for (let x = 0; x < w; x++) if (BAYER[(y % 4) * 4 + x % 4]! / 16 < blend) c.fillRect(x, y, 1, 1);
  }

  const sunX = Math.round(narrow ? w * .84 : teeX + Math.min(w * .13, 44));
  const sunRadius = narrow ? 9 : Math.max(10, Math.min(20, Math.round(horizon * .16)));
  blob(sunX, horizon - sunRadius * .7, sunRadius, sunRadius, "#fbe3ae");
  blob(sunX, horizon - sunRadius * .7, sunRadius - 3, sunRadius - 3, cream);

  const cloud = (x: number, y: number, size: number) => {
    rect(x, y, size * 6, 2, "#fff9e8");
    rect(x + size, y - 2, size * 3, 2, "#fff9e8");
    rect(x + size * 1.6, y - 4, Math.round(size * 1.5), 2, "#fff9e8");
    rect(x + size, y + 2, size * 6, 1, "#f7dfb6");
  };
  if (!narrow) {
    cloud(w * .54, horizon * .2, 5);
    cloud(w * .84, horizon * .36, 6);
    cloud(w * .4, horizon * .1, 3);
    cloud(w * .7, horizon * .5, 3);
  }

  // Hills and tree line.
  for (let x = 0; x < w; x++) {
    const far = 9 + Math.sin(x * .031 + 1) * 5 + Math.sin(x * .011) * 5;
    const near = 5 + Math.sin(x * .045 + 4) * 3 + Math.sin(x * .017 + 2) * 3;
    rect(x, horizon - far, 1, Math.ceil(far), "#b98a5c");
    rect(x, horizon - near, 1, Math.ceil(near), "#7c8f55");
  }
  const rng = random(2024);
  for (let x = -2; x < w + 4;) {
    const size = 2 + Math.floor(rng() * 4);
    if (rng() < .3) {
      for (let j = 0; j < size + 5; j++) rect(x - Math.floor(j / 3), horizon - size - 5 + j, Math.floor(j / 3) * 2 + 1, 1, pine);
    } else {
      blob(x, horizon - size, size + 1, size, pine);
      blob(x - 1, horizon - size - 1, size - 1, size - 1.5, grass);
    }
    x += size + 1 + Math.floor(rng() * 3);
  }

  // Ground: mown lanes converge on the tee's vanishing point.
  const depth = h - horizon;
  for (let y = 0; y < depth; y++) {
    const near = y / depth;
    const lane = 5 + near * w * .13;
    const row = Math.floor(9 / (near + .12));
    for (let x = 0; x < w; x += 1) {
      const u = (x - teeX) / lane;
      const rough = Math.abs(u) > 4.2 + Math.sin(y * .5) * .12;
      c.fillStyle = rough ? (((x * 7 + y * 13) % 11 === 0) ? grass : "#2f6540") : (Math.floor(u + 100) + row) % 2 === 0 ? grass : light;
      c.fillRect(x, horizon + y, 1, 1);
    }
  }
  rect(0, horizon, w, 1, pine);

  const ground = (near: number) => horizon + Math.round(depth * near);
  const flag = (x: number, near: number, size: number) => {
    const y = ground(near);
    blob(x, y, size * 1.7, Math.max(2, size * .4), lime);
    rect(x, y - size, 1, size, cream);
    rect(x + 1, y - size, Math.ceil(size * .5), Math.ceil(size * .3), orange);
  };
  const spread = Math.max(w * .2, 34);
  if (!narrow) flag(teeX - spread * 1.15, .14, 9);
  flag(teeX + spread * .9, .09, 7);

  const sign = (label: string, x: number, near: number) => {
    const y = ground(near);
    const boardWidth = label.length * 4 + 3;
    rect(x + 2, y - 4, 1, 4, dark);
    rect(x + boardWidth - 3, y - 4, 1, 4, dark);
    rect(x - 1, y - 14, boardWidth + 2, 11, dark);
    rect(x, y - 13, boardWidth, 9, cream);
    [...label].forEach((digit, i) => [...DIGITS[digit]!].forEach((on, j) => {
      if (on === "1") rect(x + 2 + i * 4 + j % 3, y - 11 + Math.floor(j / 3), 1, 1, dark);
    }));
  };
  // Range balls in uneven clusters, larger toward the viewer.
  for (let i = 0; i < w * .24; i++) {
    const near = .08 + rng() ** .8 * .9;
    const x = Math.round(rng() * w);
    const y = ground(near);
    if (Math.abs(x - teeX) < 24 && Math.abs(y - teeY) < 12) continue;
    const size = near > .55 ? 2 : 1;
    rect(x, y + size, size + 1, 1, pine);
    rect(x, y, size, size, "#fbfaf2");
  }

  if (!narrow) sign("200", teeX - spread * .72 - 8, .2);
  sign("150", teeX + spread * .62, .3);

  // Tee area.
  if (options.tee === false) return;
  blob(teeX, teeY + 1, 27, 6, pine);
  blob(teeX, teeY, 26, 5.5, lime);
  blob(teeX, teeY - 1, 22, 3.5, "#b8d680");
  for (const side of [-20, 19]) {
    rect(teeX + side, teeY + 1, 3, 2, orange);
    rect(teeX + side, teeY + 3, 3, 1, pine);
  }
}
