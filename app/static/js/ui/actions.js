import { state } from "../../state.js";
import { api } from "../api.js";

export function bindActions() {
  document.querySelectorAll("#bar [data-action]").forEach((btn) => {
    btn.addEventListener("click", () => handleAction(btn.dataset.action));
  });
}

async function handleAction(action) {
  const c = state.current;
  if (!c) return;

  try {
    if (action === "backup") {
      await api.backup(c.id);
    } else if (action === "connect") {
      await api.sendCommand(c.id, "show version");
    } else if (action === "reboot") {
      if (!confirm(`Redémarrer ${c.name} ?`)) return;
      await api.pushConfig(c.id, ["reload"]);   // à adapter selon OS
    }
    // rafraîchir le panneau tâches via polling déjà en place
  } catch (e) {
    alert(`Action '${action}' échouée : ${e.message}`);
  }
}