/** While the page's main heading is scrolled out of view, the navbar name grows in the middle and the play button shows. */
export function setupBrand(topbar: HTMLElement, title: HTMLElement) {
  const brand = topbar.querySelector<HTMLElement>(".brand")!;
  const links = topbar.querySelector<HTMLElement>(".links")!;
  const toggle = topbar.querySelector<HTMLElement>(".menu-toggle")!;

  const place = () => {
    const grow = parseFloat(getComputedStyle(brand).getPropertyValue("--brand-grow"));
    const width = brand.offsetWidth * grow;
    const middle = (topbar.clientWidth - width) / 2;
    const right = links.offsetWidth ? links : toggle;
    // On narrower windows the links or menu button reach past the middle, so stop short of them.
    const left = Math.max(brand.offsetLeft, Math.min(middle, right.offsetLeft - width - 8));
    brand.style.setProperty("--brand-slide", `${left - brand.offsetLeft}px`);
  };
  const resized = new ResizeObserver(place);
  [topbar, brand, links, toggle].forEach((element) => resized.observe(element));

  const update = () =>
    topbar.toggleAttribute("data-past-name", title.getBoundingClientRect().bottom <= topbar.offsetHeight);
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  topbar.querySelector("[data-play-range]")?.addEventListener("click", () =>
    document.querySelector<HTMLButtonElement>("[data-start-animation]")?.click());
  place();
  update();
}
