import { random } from "../art/pixels";

/** CSS pixels per scene pixel. */
export const SCENE_PIXEL = 4;

/** Height of the far tee above the horizon, in scene pixels. */
export const HILL = 9;

type SceneOptions = {
  horizon: number;
  /** The line the mown lanes run along. */
  teeX: number;
  /** The top of the raised tee at the far end. Without it, the range is flat and has no tee. */
  teeY?: number;
  /** Height of the grass that nothing covers. Narrow scenes size their flags and signs to it. */
  open?: number;
  /** The lower right corner of anything on top of the grass to the left of the tee. */
  covered?: { right: number; bottom: number };
};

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
  const hill = options.teeY !== undefined;
  const teeY = hill ? Math.round(options.teeY! / SCENE_PIXEL) : h;
  // The far sign on small screens is too small for scene pixels, so that canvas has one pixel per CSS pixel.
  const detail = narrow && hill ? SCENE_PIXEL : 1;
  element.width = w * detail;
  element.height = h * detail;
  element.style.width = detail > 1 ? `${w * SCENE_PIXEL}px` : "";
  element.style.height = detail > 1 ? `${h * SCENE_PIXEL}px` : "";
  const c = element.getContext("2d")!;
  c.scale(detail, detail);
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

  const sunX = Math.round(narrow ? Math.min(w - 11, hill ? teeX + Math.min(w * .32, 44) : w * .84) : teeX + Math.min(w * .13, 44));
  const sunRadius = narrow ? 9 : Math.max(10, Math.min(20, Math.round(horizon * .16)));
  // On narrow scenes the hill reaches the edges, so the sun sits higher.
  const sunY = horizon - (narrow && hill ? HILL + 4 : sunRadius * .7);
  blob(sunX, sunY, sunRadius, sunRadius, "#fbe3ae");
  blob(sunX, sunY, sunRadius - 3, sunRadius - 3, cream);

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
  const laneWidth = (near: number) => 5 + near * w * .13;
  for (let y = 0; y < depth; y++) {
    const near = y / depth;
    const lane = laneWidth(near);
    const row = Math.floor(9 / (near + .12));
    for (let x = 0; x < w; x += 1) {
      const u = (x - teeX) / lane;
      const rough = Math.abs(u) > 4.2 + Math.sin(y * .5) * .12;
      c.fillStyle = rough ? (((x * 7 + y * 13) % 11 === 0) ? grass : "#2f6540") : (Math.floor(u + 100) + row) % 2 === 0 ? grass : light;
      c.fillRect(x, horizon + y, 1, 1);
    }
  }
  rect(0, horizon, w, 1, pine);

  // The far tee: a raised end of the range, with the mown lanes running up to it.
  if (hill) {
    const crest = horizon - teeY;
    const reach = Math.min(74, Math.round(w * .47));
    for (let x = -reach; x <= reach; x++) {
      const u = Math.abs(x) / reach;
      const top = Math.round((crest + 1) * (u < .3 ? 1 : .5 + .5 * Math.cos((u - .3) / .7 * Math.PI)));
      if (top <= 0) continue;
      for (let y = -top; y <= 0; y++) {
        const half = 21 + (y + crest) * .35;
        const lane = Math.floor(x / (half / 4.2) + 100);
        const row = Math.floor((y + 100) / 3);
        const mown = Math.abs(x) < half;
        rect(teeX + x, horizon + y, 1, 1, y === -top ? (mown ? light : grass) : mown ? ((lane + row) % 2 ? light : grass) : (x * 7 + y * 13) % 11 === 0 ? grass : "#2f6540");
      }
      rect(teeX + x, horizon - top - 1, 1, 1, pine);
    }
  }

  const ground = (near: number) => horizon + Math.round(depth * near);
  const flag = (x: number, near: number, size: number, shaded = size > 10) => {
    const y = ground(near);
    if (shaded) blob(x, y + 1, size * 1.6, size * .36, pine);
    blob(x, y, size * (shaded ? 1.6 : 1.7), Math.max(2, size * (shaded ? .34 : .4)), lime);
    if (shaded) blob(x, y, size * 1.25, size * .22, "#b8d680");
    rect(x, y - size, 1, size, cream);
    rect(x + 1, y - size, Math.ceil(size * .5), Math.ceil(size * .3), orange);
  };
  const sign = (label: string, x: number, near: number, k = 1) => {
    const y = ground(near);
    const boardWidth = label.length * 4 + 3;
    // Every part of a closer sign grows by a whole number of scene pixels.
    const part = (px: number, py: number, pw: number, ph: number, fill: string) => rect(x + px * k, y + py * k, pw * k, ph * k, fill);
    part(2, -4, 1, 4, dark);
    part(boardWidth - 3, -4, 1, 4, dark);
    part(-1, -14, boardWidth + 2, 11, dark);
    part(0, -13, boardWidth, 9, cream);
    [...label].forEach((digit, i) => [...DIGITS[digit]!].forEach((on, j) => {
      if (on === "1") part(2 + i * 4 + j % 3, -11 + Math.floor(j / 3), 1, 1, dark);
    }));
  };
  /** A sign smaller than scene pixels allow. The outside is exactly `k` times a normal sign, and the digits use whole CSS pixels. */
  const smallSign = (label: string, center: number, near: number, k: number) => {
    const css = (px: number, py: number, pw: number, ph: number, fill: string) => {
      c.fillStyle = fill;
      c.fillRect(px / SCENE_PIXEL, py / SCENE_PIXEL, pw / SCENE_PIXEL, ph / SCENE_PIXEL);
    };
    const size = (scenePixels: number) => Math.round(scenePixels * SCENE_PIXEL * k);
    const cell = size(1);
    const outer = size(label.length * 4 + 5);
    const board = size(11);
    const left = Math.round(center * SCENE_PIXEL - outer / 2);
    const bottom = ground(near) * SCENE_PIXEL;
    const top = bottom - size(14);
    for (const x of [left + cell * 3, left + outer - cell * 4]) css(x, top + board, cell, bottom - top - board, dark);
    css(left, top, outer, board, dark);
    css(left + cell, top + cell, outer - cell * 2, board - cell * 2, cream);
    const textLeft = left + Math.round((outer - (label.length * 4 - 1) * cell) / 2);
    const textTop = top + Math.round((board - 5 * cell) / 2);
    [...label].forEach((digit, i) => [...DIGITS[digit]!].forEach((on, j) => {
      if (on === "1") css(textLeft + (i * 4 + j % 3) * cell, textTop + Math.floor(j / 3) * cell, cell, cell, dark);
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

  // The golfer hits toward the viewer, so the larger number is on the closer sign.
  const spread = Math.max(w * .2, 34);
  if (!hill) {
    if (!narrow) {
      flag(teeX - spread * 1.15, .14, 9);
      sign("150", teeX - spread * .72 - 8, .2);
    }
    flag(teeX + spread * .9, .09, 7);
    sign(narrow ? "150" : "200", teeX + spread * .62, .3);
    return;
  }
  if (narrow) {
    const open = Math.round((options.open ?? 0) / SCENE_PIXEL);
    const roomy = open >= 30;
    const side = Math.min(w * .5 - 4, 64);
    const farSize = 8;
    const closeSize = roomy ? Math.min(15, open * .4) : 15;
    // The far flag and the 150 sign each stand halfway between the middle of the mown lanes and their edge.
    const halfway = (near: number) => laneWidth(near) * 4.2 * .5;
    const flagNear = (roomy ? 12 : Math.max(9, open * .7)) / depth;
    const signNear = (roomy ? 13 : Math.max(9, open - 4)) / depth;
    flag(teeX + halfway(flagNear), flagNear, farSize, true);
    if (roomy) {
      flag(Math.max(16, teeX - side * .62), (open - 7) / depth, closeSize);
      // With little grass, the closer sign moves right so it doesn't cover the far flag's green.
      const signX = open < 34 ? halfway(flagNear) + 16 : 14;
      sign("200", Math.min(w - 19, teeX + signX), (open - 2) / depth);
    }
    // The 150 sign is to the 200 sign as the 150 flag is to the 200 flag.
    smallSign("150", teeX - halfway(signNear), signNear, farSize / closeSize);
  } else {
    // The flag and sign on the left move right when the play button would cover them.
    const { right, bottom } = options.covered ?? { right: 0, bottom: 0 };
    const clear = right / SCENE_PIXEL + 2;
    const size = Math.min(26, depth * .36);
    const besideButton = ground(.82) - size < bottom / SCENE_PIXEL + 2;
    const flagX = Math.max(teeX - spread * .72, besideButton ? clear : 0);
    sign("150", Math.max(teeX - spread * .52, clear), .3);
    flag(teeX + spread * 1.08, .3, 14);
    flag(flagX, .82, size);
    sign("200", Math.max(teeX + spread * .36, flagX + size * 1.6 + 2), .84, depth >= 66 ? 2 : 1);
  }

  // Tee area.
  blob(teeX, teeY + 1, 16, 3.4, pine);
  blob(teeX, teeY, 15, 3, lime);
  blob(teeX, teeY, 12, 2, "#b8d680");
  for (const side of [-12, 11]) rect(teeX + side, teeY + 1, 2, 1, orange);
}
