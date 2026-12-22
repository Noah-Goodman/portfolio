import { paintScene, SCENE_PIXEL } from "./scene";
import { GOLFER, IMPACT, showPose } from "./swing";

const SWING_MS = 2600;

/** Paints the opening view and plays one swing when motion is allowed. */
export function setupHero(hero: HTMLElement) {
  const canvas = hero.querySelector<HTMLCanvasElement>("[data-hero-scene]")!;
  const copy = hero.querySelector<HTMLElement>("[data-hero-copy]")!;
  const golfer = hero.querySelector<HTMLElement>("[data-hero-golfer]")!;
  const ball = hero.querySelector<HTMLElement>("[data-hero-ball]")!;
  const poses = [...golfer.querySelectorAll<SVGGElement>("[data-swing-pose]")];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let ballX = 0;
  let ballY = 0;
  let scale = 4;
  let painted = "";
  let frame = 0;

  const snap = (n: number) => Math.round(n / SCENE_PIXEL) * SCENE_PIXEL;

  function placeBall(flight: number) {
    const growth = flight ** 2.6;
    const x = ballX + hero.clientWidth * .1 * growth;
    const y = ballY - Math.sin(flight * Math.PI * .62) * hero.clientHeight * .75 - growth * hero.clientHeight * .35;
    const size = 2 * scale + growth * 150;
    ball.style.transform = `translate(${snap(x)}px, ${snap(y)}px) scale(${size / 168})`;
  }

  function layout() {
    const width = hero.clientWidth;
    const height = hero.clientHeight;
    const key = `${width}x${height}x${copy.offsetHeight}`;
    if (key === painted) return;
    painted = key;
    const wide = width > 860;
    scale = wide ? Math.min(6, Math.max(4, Math.floor(height / 150))) : 3;
    // The horizon sits below the introduction so its text always has sky behind it.
    const horizon = Math.min(height * .8, Math.max(height * .52, copy.offsetTop + copy.offsetHeight + 72));
    const teeX = snap(width * (wide ? .72 : .5));
    const teeY = snap(height - (wide ? Math.max(48, (height - horizon) * .28) : 40));
    paintScene(canvas, width, height, { horizon, teeX, teeY });
    golfer.style.width = `${GOLFER.width * scale}px`;
    golfer.style.height = `${GOLFER.height * scale}px`;
    golfer.style.left = `${teeX - GOLFER.foot[0] * scale}px`;
    golfer.style.top = `${teeY - GOLFER.foot[1] * scale}px`;
    ballX = teeX + (GOLFER.ball[0] - GOLFER.foot[0]) * scale;
    ballY = teeY + (GOLFER.ball[1] - GOLFER.foot[1]) * scale;
    placeBall(0);
    hero.dataset.ready = "true";
  }

  function swing() {
    if (reduced.matches) return;
    const began = performance.now();
    const step = (now: number) => {
      const phase = Math.min(1, (now - began) / SWING_MS);
      if (reduced.matches || phase === 1) {
        showPose(poses, 0);
        placeBall(0);
        return;
      }
      showPose(poses, phase);
      placeBall(Math.min(1, Math.max(0, (phase - IMPACT) / .45)));
      frame = requestAnimationFrame(step);
    };
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(step);
  }

  new ResizeObserver(layout).observe(hero);
  document.fonts.ready.then(layout);
  layout();
  window.setTimeout(swing, 900);
}
