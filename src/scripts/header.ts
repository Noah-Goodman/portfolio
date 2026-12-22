import { paintScene } from "./scene";

/** Paints the range behind a project page's title. */
export function setupHeader(header: HTMLElement) {
  const canvas = header.querySelector<HTMLCanvasElement>("[data-header-scene]")!;
  const copy = header.querySelector<HTMLElement>("[data-header-copy]")!;
  let painted = "";
  const layout = () => {
    const width = header.clientWidth;
    const height = header.clientHeight;
    const horizon = copy.offsetTop + copy.offsetHeight + 72;
    const key = `${width}x${height}x${horizon}`;
    if (key === painted) return;
    painted = key;
    paintScene(canvas, width, height, { horizon, teeX: width * (width > 860 ? .72 : .5), teeY: height, tee: false });
  };
  new ResizeObserver(layout).observe(header);
  document.fonts.ready.then(layout);
  layout();
}
