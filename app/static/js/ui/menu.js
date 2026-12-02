import { MENU } from "../config.js";
import { state, setTab, subscribe } from "../../state.js";

const $menu = () => document.getElementById("menu");

export function renderMenu() {
  $menu().innerHTML = MENU.map(([id, label, icon]) =>
    `<div class="mi ${state.tab === id ? "sel" : ""}" data-tab="${id}">
       <span>${icon}</span>${label}
     </div>`).join("");

  document.querySelectorAll(".tab").forEach((t) =>
    t.classList.toggle("on", t.id === `t-${state.tab}`));
}

export function bindMenu() {
  $menu().addEventListener("click", (e) => {
    const el = e.target.closest("[data-tab]");
    if (el) setTab(el.dataset.tab);
  });
  document.querySelectorAll("#bar [data-tab]").forEach((b) =>
    b.addEventListener("click", () => setTab(b.dataset.tab)));

  subscribe(renderMenu);
  renderMenu();
}