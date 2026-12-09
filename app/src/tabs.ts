// Pestañas accesibles: cada [role="tab"] muestra el panel que indica su aria-controls.
// Clic para elegir; flechas izquierda/derecha para moverse entre pestañas con el teclado.
export function setupTabs(tablist: HTMLElement): void {
  const tabs = Array.from(tablist.querySelectorAll<HTMLButtonElement>('[role="tab"]'));

  const select = (selectedTab: HTMLButtonElement): void => {
    for (const tab of tabs) {
      const isSelected = tab === selectedTab;
      tab.setAttribute("aria-selected", String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1; // con Tab solo se llega a la pestaña activa

      const panel = document.getElementById(tab.getAttribute("aria-controls") ?? "");
      if (panel) panel.hidden = !isSelected;
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(tab));

    tab.addEventListener("keydown", (ev) => {
      if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
      const step = ev.key === "ArrowRight" ? 1 : -1;
      const next = tabs[(index + step + tabs.length) % tabs.length]; // da la vuelta al llegar al extremo
      if (next) {
        select(next);
        next.focus();
      }
    });
  });
}
