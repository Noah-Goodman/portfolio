import { clamp, createGlass, smooth, snap } from "./glass";
import { paintScene } from "./scene";
import { GOLFER, IMPACT, showPose } from "./swing";

type AnimationLibraries = {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
};

const BALL_SIZE = 168;
const GOLFER_SCALE = 3;
const RETURN_KEY = "range-shot";
const DESKTOP_MOTION = "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (min-width: 768px) and (min-height: 700px)";

export function setupIncomingRange(portfolio: HTMLElement, loadLibraries: () => Promise<AnimationLibraries>) {
  const stage = portfolio.querySelector<HTMLElement>("#range-stage")!;
  const cards = [...stage.querySelectorAll<HTMLElement>("[data-project-card]")];
  const start = portfolio.querySelector<HTMLButtonElement>("[data-start-animation]")!;
  const exit = portfolio.querySelector<HTMLButtonElement>("[data-exit-animation]")!;
  const count = stage.querySelector<HTMLElement>("[data-shot-count]")!;
  const status = portfolio.querySelector<HTMLElement>("[data-animation-status]")!;
  const cue = stage.querySelector<HTMLElement>("[data-scroll-cue]")!;
  const ball = stage.querySelector<HTMLElement>("[data-ball]")!;
  const shadow = stage.querySelector<HTMLElement>("[data-ball-shadow]")!;
  const golfer = stage.querySelector<HTMLElement>("[data-golfer]")!;
  const poses = [...golfer.querySelectorAll<SVGGElement>("[data-swing-pose]")];
  const navigation = [...stage.querySelectorAll<HTMLButtonElement>("[data-reveal-shot]")];
  const background = stage.querySelector<HTMLCanvasElement>("[data-range-background]")!;
  const supported = window.matchMedia(DESKTOP_MOTION);
  const playhead = { position: 0 };
  let scene: ReturnType<typeof createGlass> | null = null;
  let context: ReturnType<AnimationLibraries["gsap"]["context"]> | null = null;
  let timeline: ReturnType<AnimationLibraries["gsap"]["timeline"]> | null = null;
  let libraries: Promise<AnimationLibraries> | null = null;
  let active = false;
  let generation = 0;
  let lastShot = -1;
  let lastReveal = -1;

  // The ball starts beside the golfer's front foot and ends at the opening it breaks.
  let tee = { x: 0, y: 0 };
  let ballStart = { x: 0, y: 0 };

  function createScene() {
    const created = createGlass(stage, cards);
    tee = { x: snap(created.width / 2), y: snap(created.height * .72) };
    ballStart = {
      x: tee.x + (GOLFER.ball[0] - GOLFER.foot[0]) * GOLFER_SCALE,
      y: tee.y + (GOLFER.ball[1] - GOLFER.foot[1]) * GOLFER_SCALE,
    };
    paintScene(background, created.width, created.height, { horizon: created.height * .47, teeX: tee.x, teeY: tee.y });
    golfer.style.left = `${tee.x - GOLFER.foot[0] * GOLFER_SCALE}px`;
    golfer.style.top = `${tee.y - GOLFER.foot[1] * GOLFER_SCALE}px`;
    golfer.style.width = `${GOLFER.width * GOLFER_SCALE}px`;
    golfer.style.height = `${GOLFER.height * GOLFER_SCALE}px`;
    return created;
  }

  function render() {
    if (!scene) return;
    const position = clamp(playhead.position, 0, cards.length);
    const index = Math.min(cards.length - 1, Math.floor(position));
    const phase = position - index;
    const hole = scene.shots[index]!.hole;
    scene.render(index, phase);

    // Flight perspective and every sprite position use the same four-pixel grid.
    const flight = clamp((phase - IMPACT) / (.65 - IMPACT));
    const perspective = flight ** 3.2;
    const travelX = hole.x - ballStart.x;
    const travelY = hole.y - ballStart.y;
    const drop = clamp((phase - .68) / .28);
    const x = phase <= .65 ? ballStart.x + travelX * perspective : hole.x + 25 * drop;
    const y = phase <= .65
      ? ballStart.y + travelY * perspective - Math.sin(flight * Math.PI) * scene.height * .16
      : hole.y - 40 * drop + (scene.height - hole.y + 180) * drop * drop;
    const size = Math.max(6, snap(6 + (BALL_SIZE - 6) * perspective));
    const rotation = Math.round(85 * drop / 12) * 12;
    ball.style.transform = `translate(${snap(x)}px, ${snap(y)}px) scale(${size / BALL_SIZE}) rotate(${rotation}deg)`;
    ball.style.opacity = String(1 - smooth(.94, 1, phase));
    shadow.style.transform = `translate(${snap(ballStart.x + travelX * perspective)}px, ${snap(ballStart.y + (scene.height - ballStart.y) * perspective + 4)}px) scale(${.2 + perspective * 2.2}, ${.5 + perspective * .7})`;
    shadow.style.opacity = String((1 - smooth(.6, .66, phase)) * .28);
    showPose(poses, phase);

    if (lastShot !== index) {
      count.textContent = `SHOT ${index + 1} / ${cards.length}`;
      lastShot = index;
    }
    const revealed = phase >= .9 ? index : index - 1;
    if (lastReveal !== revealed) {
      navigation.forEach((button, i) => button.setAttribute("aria-pressed", String(i <= revealed)));
      cards.forEach((card, i) => { card.dataset.revealed = String(i <= revealed); });
      cue.textContent = revealed === cards.length - 1 ? "CLICK A PROJECT TO OPEN IT / SCROLL UP TO REWIND ↑" : revealed >= 0 ? "SCROLL FOR THE NEXT SHOT / CLICK A PROJECT TO OPEN IT" : "SCROLL TO TAKE A SHOT ↓";
      if (revealed >= 0 && revealed > lastReveal) status.textContent = `${cards[revealed]!.dataset.title} revealed. Shot ${revealed + 1} of ${cards.length}.`;
      lastReveal = revealed;
    }
  }

  function stop(focusStart = false) {
    generation++;
    active = false;
    context?.revert();
    context = null;
    timeline = null;
    scene?.dispose();
    scene = null;
    portfolio.classList.remove("is-playing");
    start.disabled = !supported.matches;
    start.setAttribute("aria-expanded", "false");
    start.innerHTML = 'PLAY THE RANGE <span aria-hidden="true">▶</span>';
    if (focusStart) {
      start.focus({ preventScroll: true });
      start.scrollIntoView({ block: "center", behavior: "instant" });
      status.textContent = "Animation closed. All projects are available in the project list.";
    }
  }

  function goToShot(trigger: { start: number; end: number }, position: number) {
    playhead.position = position;
    render();
    window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * (position / cards.length) - .1, behavior: "instant" });
  }

  async function enter(shot = 0) {
    if (active || !supported.matches || cards.length === 0) return;
    const ticket = ++generation;
    start.disabled = true;
    start.textContent = "LOADING…";
    try {
      libraries ??= loadLibraries();
      const { gsap, ScrollTrigger } = await libraries;
      if (ticket !== generation || !supported.matches) return;
      portfolio.classList.add("is-playing");
      active = true;
      playhead.position = 0;
      lastShot = -1;
      lastReveal = -2;
      scene = createScene();
      render();
      context = gsap.context(() => {
        timeline = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${window.innerHeight * cards.length * 1.4}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
            onRefresh: () => {
              if (!scene) return;
              const rect = stage.getBoundingClientRect();
              if (Math.abs(scene.width - rect.width) > 1 || Math.abs(scene.height - rect.height) > 1) {
                scene.dispose();
                scene = createScene();
              }
              render();
            },
          },
          onUpdate: render,
        });
        cards.forEach((_, index) => {
          timeline!.addLabel(`shot-${index + 1}`, index);
          timeline!.to(playhead, { position: index + 1, duration: 1, ease: "none" }, index);
        });
      }, stage);
      ScrollTrigger.refresh();
      const trigger = timeline!.scrollTrigger!;
      if (shot > 0) goToShot(trigger, shot);
      else window.scrollTo({ top: trigger.start, behavior: "instant" });
      ScrollTrigger.update();
      exit.focus({ preventScroll: true });
      start.setAttribute("aria-expanded", "true");
      start.disabled = false;
      start.innerHTML = 'PLAY THE RANGE <span aria-hidden="true">▶</span>';
      status.textContent = `Animation started. Scroll to take ${cards.length} shots, or use the numbered project buttons. Press Escape to return to the project list.`;
    } catch (error) {
      stop();
      libraries = null;
      console.error("Could not start the range animation.", error);
      status.textContent = "The animation could not load. All projects are available below.";
    }
  }

  start.disabled = !supported.matches;
  start.setAttribute("aria-expanded", "false");
  start.addEventListener("click", () => enter());
  exit.addEventListener("click", () => stop(true));
  navigation.forEach((button, index) => button.addEventListener("click", () => {
    const trigger = timeline?.scrollTrigger;
    if (!trigger) return;
    goToShot(trigger, index + 1);
  }));

  // Opening a project from the glass remembers the shot, so the Back button returns to it.
  cards.forEach((card) => card.querySelector("[data-project-link]")!.addEventListener("click", () => {
    if (active) sessionStorage.setItem(RETURN_KEY, String(lastReveal + 1));
  }));
  const returnShot = Number(sessionStorage.getItem(RETURN_KEY));
  sessionStorage.removeItem(RETURN_KEY);
  const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (returnShot > 0 && visit?.type === "back_forward") void enter(returnShot);
  window.addEventListener("pageshow", (event) => { if (event.persisted) sessionStorage.removeItem(RETURN_KEY); });
  portfolio.addEventListener("focusin", (event) => {
    const target = event.target;
    if (!active || !(target instanceof HTMLElement)) return;
    const card = target.closest<HTMLElement>("[data-project-card]");
    if (card && (card.style.opacity !== "1" || card.querySelector<HTMLElement>(".project-copy")!.style.opacity !== "1")) {
      stop();
      target.scrollIntoView({ block: "center", behavior: "instant" });
      status.textContent = `${card.dataset.title} is available in the project list.`;
    }
  });
  document.querySelectorAll<HTMLElement>("[data-static-link]").forEach((link) => link.addEventListener("click", () => stop()));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && active) stop(true); });
  supported.addEventListener("change", () => {
    if (!supported.matches) stop();
    start.disabled = !supported.matches;
  });
  document.addEventListener("astro:before-swap", () => stop(), { once: true });
}
