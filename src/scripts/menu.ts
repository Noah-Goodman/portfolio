/** Opens and closes the slide-in menu that replaces the navbar links on smaller screens. */
export function setupMenu(toggle: HTMLButtonElement, menu: HTMLDialogElement) {
  toggle.addEventListener("click", () => {
    menu.showModal();
    toggle.setAttribute("aria-expanded", "true");
  });
  menu.addEventListener("close", () => toggle.setAttribute("aria-expanded", "false"));
  // The panel fills the dialog, so a click on the dialog itself landed on the blurred page behind it.
  menu.addEventListener("click", (event) => {
    if (event.target === menu || (event.target as Element).closest("a, [data-menu-close]")) menu.close();
  });
  // Escape closes only the menu, not the range animation behind it.
  menu.addEventListener("keydown", (event) => { if (event.key === "Escape") event.stopPropagation(); });
  window.matchMedia("(min-width: 1024px)").addEventListener("change", (event) => { if (event.matches) menu.close(); });
}
