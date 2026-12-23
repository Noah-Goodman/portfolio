/**
 * The folded corner that shows a project card opens a page. It is drawn in 4px pixels on a canvas that stays empty until
 * the corner peels.
 */
const PIXEL = 4;
/** How far the fold reaches along the card's edges once it has settled, in px. */
const SIZE = 84;
/** How long the fold takes to open, bounce included, or to close, in ms. */
const SPEED = 300;
/** Higher goes further past the final size before settling: 2.2 is about 14%. */
const BOUNCE = 2.2;
const COLORS = { edge: "#142d27", page: "#f1844d", pageShade: "#d4662f", back: "#f8f1d9", crease: "#e0cf9c", shadow: "rgb(0 0 0 / .35)" };
const ARROW = ["..#..", "...#.", "#####", "...#.", "..#.."];
/** The arrow's distance from the corner, in pixels. */
const ARROW_INSET = 3;
const CELLS = Math.ceil((SIZE * 1.2) / PIXEL) + 3;

const openEase = (t: number) => 1 + (BOUNCE + 1) * (t - 1) ** 3 + BOUNCE * (t - 1) ** 2;
const closeEase = (t: number) => t * (2 - t);

function draw(canvas: HTMLCanvasElement, length: number) {
  const context = canvas.getContext("2d")!;
  const n = Math.round(length / PIXEL);
  if (canvas.width !== CELLS) {
    canvas.width = canvas.height = CELLS;
    canvas.style.width = canvas.style.height = `${CELLS * PIXEL}px`;
  }
  context.clearRect(0, 0, CELLS, CELLS);
  if (n < 3) return;
  // right counts pixels in from the right edge, and y counts down from the top.
  for (let y = 0; y <= n + 1; y++) for (let right = 0; right <= n + 1; right++) {
    const fromCrease = right + y - (n - 1);
    let color: keyof typeof COLORS;
    if (right >= n || y >= n) {
      if (fromCrease <= 0 || right === 0 || y === 0) continue;
      color = "shadow";
    } else if (fromCrease < 0) {
      // The arrow is printed on the page underneath, so the fold uncovers it.
      const arrow = ARROW[y - ARROW_INSET]?.[ARROW.length - 1 - (right - ARROW_INSET)] === "#";
      color = arrow ? "edge" : fromCrease >= -2 ? "pageShade" : "page";
    } else if (fromCrease === 0 || right === n - 1 || y === n - 1) color = "edge";
    else color = fromCrease <= 2 ? "crease" : "back";
    context.fillStyle = COLORS[color];
    context.fillRect(CELLS - 1 - right, y, 1, 1);
  }
}

/** Returns a function that opens or closes the card's corner from wherever it is now. */
function createFold(card: HTMLElement, reducedMotion: MediaQueryList) {
  const canvas = card.querySelector<HTMLCanvasElement>("[data-fold]")!;
  let progress = 0;
  let frame = 0;
  let isOpen = false;
  return (open: boolean) => {
    if (open === isOpen) return;
    isOpen = open;
    const from = progress;
    const to = open ? 1 : 0;
    const ease = open ? openEase : closeEase;
    const start = performance.now();
    cancelAnimationFrame(frame);
    const step = (now: number) => {
      const t = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, (now - start) / SPEED));
      progress = t < 1 ? from + (to - from) * ease(t) : to;
      draw(canvas, SIZE * progress);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    step(start);
  };
}

/** The corner peels on hover, or while the card's link has keyboard focus. */
function foldOnHover(card: HTMLElement, fold: (open: boolean) => void) {
  let hovered = false;
  let focused = false;
  const update = () => fold(hovered || focused);
  card.addEventListener("pointerenter", (event) => { hovered = event.pointerType !== "touch"; update(); });
  card.addEventListener("pointerleave", () => { hovered = false; update(); });
  card.addEventListener("focusin", (event) => { focused = (event.target as HTMLElement).matches(":focus-visible"); update(); });
  card.addEventListener("focusout", () => { focused = false; update(); });
}

/**
 * One card is peeled at a time, and the fold is at the top of the card. Scrolling down, the next card takes over once 75%
 * of it is on screen. Scrolling up, the card above takes over once all of it is, so its corner is in view. Until then the
 * last card stays peeled, unless it has left the screen. Returns a function that stops this.
 */
function foldOnScroll(cards: HTMLElement[], folds: ((open: boolean) => void)[], barHeight: number) {
  const items = cards.map((card, index) => ({ card, fold: folds[index]!, ratio: 0, ready: false, since: 0 }));
  let current: (typeof items)[number] | null = null;
  let count = 0;
  const observer = new IntersectionObserver((entries) => {
    const fresh: number[] = [];
    for (const entry of entries) {
      const index = cards.indexOf(entry.target as HTMLElement);
      const item = items[index]!;
      const wasReady = item.ready;
      item.ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
      // A card coming in from above has its top cut off until all of it shows.
      const topHidden = entry.intersectionRect.top - entry.boundingClientRect.top > 1;
      item.ready = item.ratio >= .99 || (item.ratio >= .75 && !topHidden);
      if (item.ready && !wasReady) {
        item.since = ++count;
        fresh.push(index);
      }
    }
    const from = current ? items.indexOf(current) : -1;
    let next = current;
    if (fresh.length) {
      // Several at once after a jump: the one furthest along, or the first when the page opens.
      const first = Math.min(...fresh);
      next = items[from < 0 || first < from ? first : Math.max(...fresh)]!;
    } else if (current && current.ratio < .75) {
      // Scrolled back up while the card above was still fully on screen: it takes over again.
      const above = items.filter(({ ratio }) => ratio >= .99).sort((a, b) => b.since - a.since)[0];
      next = above ?? (current.ratio > 0 ? current : null);
    }
    if (next === current) return;
    current?.fold(false);
    next?.fold(true);
    current = next;
  }, { root: document, rootMargin: `-${barHeight}px 0px 0px 0px`, threshold: [0, .01, .75, .99] });
  cards.forEach((card) => observer.observe(card));
  return () => {
    observer.disconnect();
    current?.fold(false);
  };
}

export function setupFolds(cards: HTMLElement[], barHeight: number) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const phone = window.matchMedia("(hover: none) and (max-width: 700px)");
  const folds = cards.map((card) => createFold(card, reducedMotion));
  cards.forEach((card, index) => foldOnHover(card, folds[index]!));
  let stop: (() => void) | null = null;
  const update = () => {
    stop?.();
    stop = phone.matches ? foldOnScroll(cards, folds, barHeight) : null;
  };
  phone.addEventListener("change", update);
  update();
}
