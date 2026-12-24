import { HILL, paintScene, SCENE_PIXEL } from "./scene";
import { setupCta } from "./cta";
import { GOLFER, IMPACT, SHOT_BALL, showPose, supportsRange } from "./swing";

const SWING_MS = 2600;
/** Where the opening swing begins: the top of the backswing, so the ball is hit before a visitor can scroll past. */
const START = .16;
/** Degrees left of straight up. */
const LAUNCH_ANGLE = 10;
/** How far through its flight the ball crosses the top edge. */
const LEAVES_AT = .82;
/** When the ball comes back into view, in milliseconds from the start of a full swing. */
const RETURN_MS = 2455;
/** Grass kept between the hill and the buttons on small screens, in CSS pixels. */
const MIN_GRASS = 44;

/** Paints the opening view and plays one swing when motion is allowed. Returns the button that the ball leaves in the glass. */
export function setupHero(hero: HTMLElement) {
  const canvas = hero.querySelector<HTMLCanvasElement>("[data-hero-scene]")!;
  const copy = hero.querySelector<HTMLElement>("[data-hero-copy]")!;
  const golfer = hero.querySelector<HTMLElement>("[data-hero-golfer]")!;
  const actions = hero.querySelector<HTMLElement>("[data-hero-actions]")!;
  const ball = hero.querySelector<HTMLElement>("[data-hero-ball]")!;
  const poses = [...golfer.querySelectorAll<SVGGElement>("[data-swing-pose]")];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const cta = setupCta(hero);
  let ballX = 0;
  let ballY = 0;
  let scale = 4;
  let painted = "";
  let frame = 0;
  let swung = false;

  const snap = (n: number) => Math.round(n / SCENE_PIXEL) * SCENE_PIXEL;

  /** The ball flies in a straight line at a steady speed. It is not snapped, because pixel steps make a diagonal look jagged. */
  function placeBall(flight: number) {
    const rise = (ballY + 40) * flight / LEAVES_AT;
    const x = ballX - Math.tan(LAUNCH_ANGLE * Math.PI / 180) * rise;
    const size = 2 * scale + flight ** 2.6 * 150;
    ball.style.transform = `translate(${x.toFixed(1)}px, ${(ballY - rise).toFixed(1)}px) scale(${size / SHOT_BALL})`;
  }

  /** Puts the golfer's feet on the tee, and the ball in front of him. */
  function placeGolfer(teeX: number, teeY: number) {
    golfer.style.width = `${GOLFER.width * scale}px`;
    golfer.style.height = `${GOLFER.height * scale}px`;
    golfer.style.left = `${teeX - GOLFER.foot[0] * scale}px`;
    golfer.style.top = `${teeY - GOLFER.foot[1] * scale}px`;
    ballX = teeX + (GOLFER.ball[0] - GOLFER.foot[0]) * scale;
    ballY = teeY + (GOLFER.ball[1] - GOLFER.foot[1]) * scale;
    placeBall(swung ? 1 : 0);
  }

  function layout() {
    const width = hero.clientWidth;
    const height = hero.clientHeight;
    const key = `${width}x${height}x${copy.offsetHeight}x${supportsRange.matches}`;
    if (key === painted) return;
    painted = key;
    if (width > 860) layoutWide(width, height);
    else layoutNarrow(width, height);
    hero.dataset.ready = "true";
  }

  /** The words sit on the left, and the golfer stands on the hill to the right. */
  function layoutWide(width: number, height: number) {
    // The horizon sits below the introduction so its text always has sky behind it.
    const horizon = Math.min(height * .8, Math.max(height * .52, copy.offsetTop + copy.offsetHeight + 72));
    const teeX = snap(width * .72);
    const teeY = snap(horizon - HILL * SCENE_PIXEL);
    scale = height >= 750 ? 3 : 2;
    // The play button stops short of the fairway below the golfer.
    const covered = cta.layout(teeX - 12 * Math.min(6, Math.max(4, Math.floor(height / 150))));
    paintScene(canvas, width, height, { horizon, teeX, teeY, covered });
    placeGolfer(teeX, teeY);
  }

  /** The golfer stands between the words and the buttons, which sit on the grass. */
  function layoutNarrow(width: number, height: number) {
    const hill = HILL * SCENE_PIXEL;
    const top = copy.offsetTop + copy.offsetHeight + 12;
    // The glass button is taller than the others.
    const bottom = actions.offsetTop + parseFloat(getComputedStyle(actions).paddingTop) - (supportsRange.matches ? 56 : 12);
    const room = bottom - top - hill - MIN_GRASS;
    scale = Math.max(2, Math.min(3, Math.floor(room / GOLFER.height)));
    const spare = Math.max(0, room - GOLFER.height * scale);
    const teeX = snap(width / 2);
    const teeY = snap(top + GOLFER.height * scale + spare * .35);
    const horizon = teeY + hill;
    cta.layout(width - 24);
    paintScene(canvas, width, height, { horizon, teeX, teeY, open: bottom - horizon });
    placeGolfer(teeX, teeY);
  }

  /** He looks at the ball in the glass. Where the glass stays whole, he keeps looking up after the ball. */
  function holdFinish() {
    showPose(poses, 1, "left", supportsRange.matches ? 0 : Infinity);
  }

  function swing() {
    if (reduced.matches) return;
    let began: number | undefined;
    const step = (now: number) => {
      // The clock starts on the first frame drawn, so a slow load or a background tab doesn't skip the shot.
      began ??= now - START * SWING_MS;
      const phase = (now - began) / SWING_MS;
      if (reduced.matches) {
        showPose(poses, 0);
        placeBall(0);
        return;
      }
      if (now - began >= RETURN_MS) {
        swung = true;
        holdFinish();
        cta.play();
        return;
      }
      showPose(poses, phase, "left", Infinity);
      placeBall(Math.min(1, Math.max(0, (phase - IMPACT) / .45)));
      frame = requestAnimationFrame(step);
    };
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(step);
  }

  new ResizeObserver(layout).observe(hero);
  document.fonts.ready.then(layout);
  if (!reduced.matches) showPose(poses, START);
  layout();
  swing();
  // A window that grows large enough after the swing gets the finished break.
  supportsRange.addEventListener("change", () => {
    layout();
    if (!swung) return;
    holdFinish();
    cta.finish();
  });
  return cta;
}
