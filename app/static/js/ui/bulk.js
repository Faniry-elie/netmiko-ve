import { state } from "../../state.js";
import { api } from "../api.js";

export function bindBulk() {
  const btn = document.getElementById("btn-bulk");
  if (!btn) return;

  btn.addEventListener("click", async (e) => {
    const c = state.current;
    if (!c) return;

    const group = state.devices.filter((d) => d.group === c.group);
    if (!group.length) return;

    const originalText = btn.innerHTML;
    btn.classList.add("is-loading");
    btn.disabled = true;

    for (let i = 0; i < group.length; i++) {
      btn.innerHTML = `⚡ ${i + 1}/${group.length}`;
      try {
        await api.sendCommand(group[i].id, "display version");
      } catch {
        // On continue même si un équipement échoue
      }
    }

    btn.classList.remove("is-loading");
    btn.disabled = false;
    btn.innerHTML = originalText;
  });
}