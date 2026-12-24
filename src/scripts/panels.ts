const widened = new WeakMap<HTMLElement, number>();
/** When the panel last started to widen, on the page's clock in ms. */
export const widenedAt = (card: HTMLElement) => widened.get(card) ?? -Infinity;

/** Opens the panel that the mouse or keyboard focus reaches. It stays open until another one takes over. */
export function setupPanels(grid: HTMLElement) {
  const cards = [...grid.querySelectorAll<HTMLElement>("[data-project-card]")];
  const open = (card: HTMLElement) => {
    if (card.hasAttribute("data-open")) return;
    widened.set(card, performance.now());
    cards.forEach((other) => other.toggleAttribute("data-open", other === card));
  };
  cards[0]?.setAttribute("data-open", "");
  cards.forEach((card) => {
    card.addEventListener("pointerenter", (event) => { if (event.pointerType !== "touch") open(card); });
    card.addEventListener("focusin", () => open(card));
  });
}
