import { state } from "../../state.js";
import { api } from "../api.js";

export function bindBulk() {
  document.getElementById("btn-bulk").addEventListener("click", async () => {
    const c = state.current;
    if (!c) return;
    const group = state.devices.filter((d) => d.group === c.group);
    for (const d of group) {
      try { await api.sendCommand(d.id, "show version"); }
      catch { /* le backend loggue déjà l'échec */ }
    }
  });
}