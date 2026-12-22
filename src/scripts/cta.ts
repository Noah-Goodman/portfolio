import { canvas, clamp, makeHole, makeRim, makeShards, paintCracks, readPalette, smooth, snap, trace, type Point, type Shard } from "./glass";
import { SHOT_BALL, supportsRange } from "./swing";

/** From the ball showing at the top edge to the hit, in milliseconds. */
const REENTRY_MS = 100;
/** From the hit until the button is at rest. */
const SETTLE_MS = 900;
/** From the click until the ball is off the screen. */
const DROP_MS = 620;
/** From the click until the range opens, which leaves a moment to see the hole. */
const LEAVE_MS = 850;

/** The button's size at full scale. The ball sits at its left end. */
const WIDTH = 372;
const HEIGHT = 140;
const BALL = 126;
/** Room for the cracks between the other buttons and the ball. */
const GAP = 76;
const PLATE: Point[] = [[44, 36], [148, 16], [240, 28], [352, 12], [368, 60], [344, 92], [356, 116], [228, 108], [136, 124], [48, 104]];

/** The lower right corner of the button, which the scene keeps its flags and signs clear of. */
type Covered = { right: number; bottom: number };
type Break = {
  x: number;
  y: number;
  scale: number;
  chips: Shard[];
  /** The dark hole behind the ball, and its broken edge. */
  opening: HTMLElement[];
};

/** Brings the opening shot back down onto the glass, where the ball sticks and becomes the button that starts the range. */
export function setupCta(hero: HTMLElement) {
  const find = <T extends HTMLElement = HTMLElement>(name: string) => hero.querySelector<T>(`[data-${name}]`)!;
  const button = find<HTMLButtonElement>("start-animation");
  const plate = find("cta-plate");
  const words = find("cta-words");
  const stuck = find("cta-stuck");
  const crackLayer = find("cta-cracks");
  const chipLayer = find("cta-chips");
  const ball = find("cta-ball");
  const scene = find("hero-range");
  const actions = find("hero-actions");
  const colors = readPalette(hero);
  let state: "waiting" | "breaking" | "open" | "leaving" = "waiting";
  let glass: Break | null = null;
  let frame = 0;

  /** The button goes between the other buttons and `end`, and shrinks when that gap is narrow. */
  function layout(end: number): Covered | undefined {
    crackLayer.replaceChildren();
    chipLayer.replaceChildren();
    plate.replaceChildren();
    glass = null;
    if (!supportsRange.matches) return;
    const last = actions.lastElementChild as HTMLElement;
    const after = last.offsetLeft + last.offsetWidth;
    const y = snap(last.offsetTop + last.offsetHeight / 2);
    const scale = clamp((end - after - 16) / (GAP + WIDTH), .6, 1);
    const left = snap(Math.max(after + GAP * scale, (after + end - WIDTH * scale) / 2));
    const x = left + BALL * scale / 2;
    Object.assign(button.style, { left: `${left}px`, top: `${y - HEIGHT / 2}px`, transform: `scale(${scale})` });

    const hole = { ...makeHole(2, x, y, 60 * scale), reach: 1.6 };
    const cracks = canvas(hero.clientWidth, hero.clientHeight);
    paintCracks(cracks.c, hole, colors);
    crackLayer.append(cracks.element);
    const dark = canvas(hero.clientWidth, hero.clientHeight);
    trace(dark.c, hole.points, true);
    dark.c.fillStyle = colors.dark;
    dark.c.fill();
    const opening = [dark.element, makeRim(hole, colors)];
    crackLayer.append(...opening);
    const chips = makeShards(hole, hero.clientHeight, colors);
    chipLayer.append(...chips.map(({ element }) => element));
    paintPlate();
    glass = { x, y, scale, chips, opening };
    if (state === "open") finish();
    return { right: left + WIDTH * scale, bottom: y + HEIGHT * scale / 2 };
  }

  function paintPlate() {
    const { element, c } = canvas(WIDTH, HEIGHT);
    trace(c, PLATE, true);
    c.fillStyle = colors.glass;
    c.fill();
    c.save();
    c.clip();
    c.globalAlpha = .55;
    c.fillStyle = "#fff";
    c.beginPath();
    c.moveTo(262, 0);
    c.lineTo(282, 0);
    c.lineTo(222, HEIGHT);
    c.lineTo(202, HEIGHT);
    c.fill();
    c.restore();
    trace(c, PLATE, true);
    c.lineWidth = 4;
    c.strokeStyle = colors.dark;
    c.stroke();
    plate.append(element);
  }

  function dropChips(chips: Shard[], elapsed: number) {
    chips.forEach((chip) => {
      const t = clamp(elapsed / 750 - chip.delay * 3);
      const x = snap(chip.dx * (t + .4 * t * t));
      const y = snap(chip.dy * t + chip.fall * t * t);
      chip.element.style.transform = `translate(${x}px, ${y}px) rotate(${Math.round(chip.spin * t / 12) * 12}deg)`;
    });
  }

  function placeBall(x: number, y: number, size: number) {
    ball.style.transform = `translate(${x}px, ${y}px) scale(${size / SHOT_BALL})`;
  }

  /** Draws the break a number of milliseconds after the hit. */
  function renderBreak({ chips, opening }: Break, elapsed: number) {
    hero.dataset.glass = "broken";
    // The ball plugs the hole until it is knocked through.
    opening.forEach((element) => { element.style.opacity = "0"; });
    chips.forEach(({ element }, index) => { element.style.opacity = index % 3 ? "0" : "1"; });
    dropChips(chips, elapsed);
    stuck.style.transform = "";
    plate.style.transform = "";
    plate.style.clipPath = `inset(0 ${snap(WIDTH * (1 - smooth(220, 480, elapsed)))}px 0 0)`;
    words.style.opacity = String(smooth(420, 620, elapsed));
    // One short jolt, in whole scene pixels.
    const [x, y] = elapsed < 60 ? [4, 8] : elapsed < 120 ? [-4, -4] : elapsed < 180 ? [0, 4] : [0, 0];
    scene.style.transform = `translate(${x}px, ${y}px)`;
  }

  /** Draws the ball being knocked through the glass, a number of milliseconds after the click. */
  function renderLeave({ y, scale, chips, opening }: Break, elapsed: number) {
    opening.forEach((element) => { element.style.opacity = "1"; });
    chips.forEach(({ element }) => { element.style.opacity = "1"; });
    dropChips(chips, elapsed);
    const depth = (hero.clientHeight - y + 200) / scale;
    const t = clamp(elapsed / DROP_MS);
    stuck.style.transform = `translate(${snap(20 * t)}px, ${snap(depth * t * t - 50 * t)}px) scale(${1 + .5 * t}) rotate(${Math.round(8 * t) * 12}deg)`;
    const late = clamp((elapsed - 80) / (DROP_MS - 80));
    plate.style.transform = `translateY(${snap(depth * late * late)}px) rotate(${Math.round(2 * late) * 6}deg)`;
    words.style.opacity = "0";
  }

  /** Shows the finished break without playing it. */
  function finish() {
    if (!glass) return;
    cancelAnimationFrame(frame);
    state = "open";
    renderBreak(glass, SETTLE_MS);
    hero.dataset.glass = "open";
  }

  /** Flies the ball back in from the top middle. Nothing breaks until it is drawn at rest on the glass. */
  function play() {
    if (state !== "waiting" || !glass) return;
    state = "breaking";
    const began = performance.now();
    let landed = false;
    const step = (now: number) => {
      if (!glass) { state = "waiting"; return; }
      const elapsed = now - began - REENTRY_MS;
      if (elapsed >= SETTLE_MS) return finish();
      const size = BALL * glass.scale;
      if (!landed) {
        hero.dataset.glass = "incoming";
        const t = clamp(1 + elapsed / REENTRY_MS);
        const from = { x: hero.clientWidth / 2, y: -size * .3 };
        placeBall(from.x + (glass.x - from.x) * t, from.y + (glass.y - from.y) * t, size * (.6 + .4 * t));
        landed = t === 1;
      } else renderBreak(glass, elapsed);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  /** Knocks the ball through the glass, and resolves once it is gone. */
  function knockThrough() {
    if (state !== "open" || hero.getBoundingClientRect().bottom <= 0) return Promise.resolve();
    state = "leaving";
    const began = performance.now();
    return new Promise<void>((resolve) => {
      const step = (now: number) => {
        if (state !== "leaving" || !glass || now - began >= LEAVE_MS) return resolve();
        renderLeave(glass, now - began);
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /** Puts the ball back in the glass for the visitor's return. */
  function restore() {
    if (state === "leaving") finish();
  }

  // Keyboard users can reach the button before the ball lands.
  button.addEventListener("focus", () => { if (state === "waiting" || state === "breaking") finish(); });

  return { layout, play, finish, knockThrough, restore };
}
