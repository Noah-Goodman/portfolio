import { random } from "../art/pixels";

export type Point = [number, number];
/** `reach` stretches or shortens the cracks. */
type Hole = { x: number; y: number; radius: number; points: Point[]; index: number; reach?: number };
export type Shard = { element: HTMLCanvasElement; dx: number; dy: number; spin: number; delay: number; fall: number };
type GlassShot = {
  hole: Hole;
  card: HTMLElement;
  copy: HTMLElement;
  cracks: HTMLCanvasElement;
  rim: HTMLCanvasElement;
  fragments: HTMLDivElement;
  shards: Shard[];
};
type Palette = Record<"dark" | "glass" | "glassShade", string>;

const TAU = Math.PI * 2;
export const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n));
export const snap = (n: number) => Math.round(n / 4) * 4;
export const smooth = (start: number, end: number, value: number) => {
  const p = clamp((value - start) / (end - start));
  return p * p * (3 - 2 * p);
};

function pixelPolygon(points: Point[]): Point[] {
  const result: Point[] = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i]!;
    const b = points[(i + 1) % points.length]!;
    const count = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 4));
    for (let j = 0; j < count; j++) {
      const x = snap(a[0] + (b[0] - a[0]) * j / count);
      const y = snap(a[1] + (b[1] - a[1]) * j / count);
      result.push([x, y], [snap(a[0] + (b[0] - a[0]) * (j + 1) / count), y]);
    }
  }
  return result;
}

export function trace(c: CanvasRenderingContext2D, points: Point[], close = false) {
  c.beginPath();
  c.moveTo(...points[0]!);
  const segments = close ? points.length : points.length - 1;
  for (let i = 0; i < segments; i++) {
    const a = points[i]!;
    const b = points[(i + 1) % points.length]!;
    const count = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 4));
    for (let j = 1; j <= count; j++) {
      const x = snap(a[0] + (b[0] - a[0]) * j / count);
      c.lineTo(x, snap(a[1] + (b[1] - a[1]) * (j - 1) / count));
      c.lineTo(x, snap(a[1] + (b[1] - a[1]) * j / count));
    }
  }
  if (close) c.closePath();
}

export function canvas(width: number, height: number) {
  const element = document.createElement("canvas");
  // Two CSS pixels per backing pixel keep the glass crisp without retina-sized textures.
  element.width = Math.max(1, Math.ceil(width / 2));
  element.height = Math.max(1, Math.ceil(height / 2));
  element.style.width = `${width}px`;
  element.style.height = `${height}px`;
  const c = element.getContext("2d")!;
  c.scale(element.width / width, element.height / height);
  return { element, c };
}

export function makeHole(index: number, x: number, y: number, radius: number): Hole {
  const rng = random(3701 + index * 127);
  const points: Point[] = Array.from({ length: 28 }, (_, i) => {
    const angle = i / 28 * TAU;
    const r = radius * (1.015 + rng() * .075 + (i % 5 === 0 ? -.055 : 0));
    return [snap(x + Math.cos(angle) * r), snap(y + Math.sin(angle) * r)];
  });
  return { x, y, radius, points, index };
}

/** Places the holes on both sides of a clear center lane, so the golfer stays in view. */
function layoutHoles(count: number, width: number, height: number): Hole[] {
  // Clears the top bar and the toolbar, with a margin below.
  const top = 120;
  const usable = height - 144;
  const lane = Math.max(150, width * .17);
  const left = Math.ceil(count / 2);
  const options = [1, 2].map((columns) => {
    const rows = Math.ceil(left / columns);
    const cellWidth = (width - lane) / 2 / columns;
    const cellHeight = usable / rows;
    return { columns, cellWidth, cellHeight, radius: Math.min(cellWidth * .43, cellHeight * .43, 150) };
  });
  const { columns, cellWidth, cellHeight, radius } = options.reduce((best, option) => option.radius > best.radius ? option : best);
  return Array.from({ length: count }, (_, index) => {
    const right = index >= left;
    const sideIndex = right ? index - left : index;
    const sideCount = right ? count - left : left;
    const row = Math.floor(sideIndex / columns);
    const inRow = Math.min(columns, sideCount - row * columns);
    const inset = (columns - inRow) / 2;
    const x = (right ? (width + lane) / 2 : 0) + cellWidth * (sideIndex % columns + inset + .5);
    return makeHole(index, x, top + cellHeight * (row + .5), radius);
  });
}

export function paintCracks(c: CanvasRenderingContext2D, hole: Hole, colors: Palette) {
  const rng = random(7127 + hole.index * 449);
  const arms: Point[][] = [];
  for (let i = 0; i < 15; i++) {
    const angle = (i + .35 + (rng() - .5) * .35) / 15 * TAU;
    const length = (hole.reach ?? 1) * hole.radius * (.35 + (i % 4 === 0 ? 1.5 : .8) * rng());
    const points: Point[] = [];
    for (let j = 0; j <= 4; j++) {
      const t = j / 4;
      const r = hole.radius * .99 + length * t;
      const a = angle + (rng() - .5) * .11 * (.25 + t);
      points.push([hole.x + Math.cos(a) * r, hole.y + Math.sin(a) * r]);
    }
    arms.push(points);
    trace(c, points);
    c.strokeStyle = colors.dark;
    c.lineWidth = 4;
    c.globalAlpha = .72;
    c.stroke();
    c.save();
    c.translate(-2, -2);
    trace(c, points);
    c.strokeStyle = colors.glass;
    c.lineWidth = 2;
    c.globalAlpha = .88;
    c.stroke();
    c.restore();
    for (let j = 1; j < 4; j++) {
      if (rng() > .62) {
        const p = points[j]!;
        const a = angle + (rng() > .5 ? 1 : -1) * (.38 + rng() * .55);
        const length = 12 + rng() * 34;
        trace(c, [p, [p[0] + Math.cos(a) * length * .55, p[1] + Math.sin(a) * length * .55], [p[0] + Math.cos(a + .15) * length, p[1] + Math.sin(a + .15) * length]]);
        c.strokeStyle = colors.glass;
        c.lineWidth = 2;
        c.globalAlpha = .52;
        c.stroke();
      }
    }
  }
  for (let i = 0; i < arms.length; i++) {
    if (rng() <= .18) continue;
    const a = arms[i]![1]!;
    const b = arms[(i + 1) % arms.length]![1]!;
    trace(c, [a, [(a[0] + b[0]) / 2 + (rng() - .5) * 12, (a[1] + b[1]) / 2 + (rng() - .5) * 12], b]);
    c.strokeStyle = colors.glass;
    c.lineWidth = 2;
    c.globalAlpha = .45;
    c.stroke();
  }
  c.globalAlpha = 1;
}

export function makeRim(hole: Hole, colors: Palette) {
  const extent = Math.ceil(hole.radius * 1.35 / 4) * 4;
  const { element, c } = canvas(extent * 2, extent * 2);
  element.style.left = `${hole.x - extent}px`;
  element.style.top = `${hole.y - extent}px`;
  c.translate(extent - hole.x, extent - hole.y);
  const rng = random(1237 + hole.index * 233);
  for (let i = 0; i < hole.points.length; i++) {
    const a = hole.points[i]!;
    const b = hole.points[(i + 1) % hole.points.length]!;
    const width = .035 + rng() * .2;
    const outerA: Point = [hole.x + (a[0] - hole.x) * (1 + width), hole.y + (a[1] - hole.y) * (1 + width)];
    const outerB: Point = [hole.x + (b[0] - hole.x) * (1 + width * .7), hole.y + (b[1] - hole.y) * (1 + width * .7)];
    trace(c, [a, outerA, outerB, b], true);
    c.fillStyle = i % 4 === 0 ? colors.glass : colors.glassShade;
    c.globalAlpha = i % 4 === 0 ? .62 : .24;
    c.fill();
    trace(c, [outerA, a, b]);
    c.lineWidth = 2;
    c.strokeStyle = colors.glass;
    c.globalAlpha = .88;
    c.stroke();
  }
  trace(c, hole.points, true);
  c.globalAlpha = 1;
  c.lineWidth = 2;
  c.strokeStyle = colors.glass;
  c.stroke();
  return element;
}

function makeShard(points: Point[], hole: Hole, rng: () => number, index: number, height: number, colors: Palette): Shard {
  const left = Math.floor(Math.min(...points.map(([x]) => x)) / 4) * 4 - 8;
  const top = Math.floor(Math.min(...points.map(([, y]) => y)) / 4) * 4 - 8;
  const width = Math.max(...points.map(([x]) => x)) + 8 - left;
  const h = Math.max(...points.map(([, y]) => y)) + 8 - top;
  const { element, c } = canvas(width, h);
  element.style.left = `${left}px`;
  element.style.top = `${top}px`;
  c.translate(-left, -top);
  trace(c, points, true);
  c.fillStyle = index % 3 === 0 ? colors.glass : colors.glassShade;
  c.globalAlpha = index % 3 === 0 ? .68 : .57;
  c.fill();
  c.globalAlpha = 1;
  c.lineWidth = 2;
  c.strokeStyle = colors.glass;
  c.stroke();
  const x = points.reduce((sum, p) => sum + p[0], 0) / points.length;
  const y = points.reduce((sum, p) => sum + p[1], 0) / points.length;
  return { element, dx: (x - hole.x) * (.35 + rng() * .45), dy: (y - hole.y) * (.3 + rng() * .4) - 35 - rng() * 55, spin: (rng() - .5) * 260, delay: rng() * .035, fall: height - hole.y + hole.radius * 2 + rng() * 80 };
}

export function makeShards(hole: Hole, height: number, colors: Palette) {
  const rng = random(4427 + hole.index * 211);
  const shards: Shard[] = [];
  const center: Point = [hole.x + hole.radius * .07, hole.y - hole.radius * .05];
  for (let i = 0; i < 14; i++) {
    const a = hole.points[Math.floor(i / 14 * hole.points.length)]!;
    const b = hole.points[Math.floor((i + 1) / 14 * hole.points.length) % hole.points.length]!;
    const scale = .34 + rng() * .14;
    const innerA: Point = [center[0] + (a[0] - center[0]) * scale, center[1] + (a[1] - center[1]) * scale];
    const innerB: Point = [center[0] + (b[0] - center[0]) * scale, center[1] + (b[1] - center[1]) * scale];
    shards.push(makeShard([innerA, a, b, innerB], hole, rng, i, height, colors));
    if (i % 2 === 0) shards.push(makeShard([center, innerA, innerB], hole, rng, i + 1, height, colors));
  }
  return shards;
}

export function readPalette(element: HTMLElement): Palette {
  const styles = getComputedStyle(element);
  const color = (name: string) => styles.getPropertyValue(name).trim();
  return { dark: color("--dark"), glass: color("--glass"), glassShade: color("--glass-shade") };
}

export function createGlass(stage: HTMLElement, cards: HTMLElement[]) {
  const { width, height } = stage.getBoundingClientRect();
  const colors = readPalette(stage);
  const crackLayer = stage.querySelector<HTMLElement>("[data-crack-layer]")!;
  const rimLayer = stage.querySelector<HTMLElement>("[data-rim-layer]")!;
  const shardLayer = stage.querySelector<HTMLElement>("[data-shard-layer]")!;
  const holes = layoutHoles(cards.length, width, height);

  const shots: GlassShot[] = cards.map((card, index) => {
    const hole = holes[index]!;
    const { radius } = hole;
    const size = radius * 2.4;
    const left = hole.x - size / 2;
    const top = hole.y - size / 2;
    card.style.setProperty("--hole-size", `${size}px`);
    card.style.setProperty("--hole-left", `${left}px`);
    card.style.setProperty("--hole-top", `${top}px`);
    // Small openings trade the picture for text space.
    card.style.setProperty("--hole-image-height", radius < 115 ? "36%" : "42%");
    card.style.setProperty("--hole-copy-width", radius < 115 ? "75%" : "68%");
    card.style.setProperty("--hole-title-size", `${clamp(radius * .125, 13, 18)}px`);
    card.style.setProperty("--hole-body-size", `${clamp(radius * .1077, 11, 14)}px`);
    card.style.setProperty("--hole-clip", `polygon(${pixelPolygon(hole.points).map(([x, y]) => `${(x - left) / size * 100}% ${(y - top) / size * 100}%`).join(",")})`);
    const { element: cracks, c } = canvas(width, height);
    cracks.style.inset = "0";
    paintCracks(c, hole, colors);
    crackLayer.append(cracks);
    const rim = makeRim(hole, colors);
    rimLayer.append(rim);
    const fragments = document.createElement("div");
    const shards = makeShards(hole, height, colors);
    fragments.append(...shards.map(({ element }) => element));
    shardLayer.append(fragments);
    return { hole, card, copy: card.querySelector<HTMLElement>(".project-copy")!, cracks, rim, fragments, shards };
  });

  let previousIndex = -1;
  function render(index: number, phase: number) {
    if (previousIndex !== index) {
      shots.forEach((shot, i) => {
        const opacity = i < index ? "1" : "0";
        shot.card.style.opacity = opacity;
        shot.copy.style.opacity = opacity;
        shot.rim.style.opacity = opacity;
        // Older cracks recede so they do not compete with the project text.
        shot.cracks.style.opacity = i < index ? ".45" : "0";
        shot.fragments.style.opacity = "0";
      });
      previousIndex = index;
    }
    const shot = shots[index]!;
    const opening = smooth(.7, .74, phase);
    shot.cracks.style.opacity = String(smooth(.65, .69, phase) * (1 - .55 * smooth(.88, 1, phase)));
    shot.rim.style.opacity = String(opening);
    shot.card.style.opacity = String(opening);
    shot.copy.style.opacity = String(smooth(.78, .9, phase));
    shot.fragments.style.opacity = String(smooth(.67, .71, phase) * (1 - smooth(.94, 1, phase)));
    for (const shard of shot.shards) {
      const t = clamp((phase - .7 - shard.delay) / .25);
      const x = snap(shard.dx * (t + .4 * t * t));
      const y = snap(shard.dy * t + shard.fall * t * t);
      const rotation = Math.round(shard.spin * t / 12) * 12;
      shard.element.style.transform = `translate(${x}px, ${y}px) rotate(${rotation}deg)`;
    }
  }

  function dispose() {
    crackLayer.replaceChildren();
    rimLayer.replaceChildren();
    shardLayer.replaceChildren();
    cards.forEach((card) => {
      card.removeAttribute("style");
      card.querySelector<HTMLElement>(".project-copy")!.style.removeProperty("opacity");
    });
  }

  return { width, height, shots, render, dispose };
}
