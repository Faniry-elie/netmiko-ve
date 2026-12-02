import { state, setLoading } from "../state.js";
import { api } from "../api.js";
import { withLoading } from "../ui/loader.js";

const LABELS = {
  connect: "Connexion…",
  backup:  "Sauvegarde…",
  reboot:  "Redémarrage…",
};

export function bindActions() {
  document.querySelectorAll("#bar [data-action]").forEach((btn) => {
    btn.addEventListener("click", () => handleAction(btn.dataset.action, btn));
  });
}

async function handleAction(action, button) {
  const c = state.current;
  if (!c) return;

  if (action === "reboot" && !confirm(`Redémarrer ${c.name} ?`)) return;

  try {
    await withLoading(button, LABELS[action] || "Patientez…", async () => {
      if (action === "backup")        await api.backup(c.id);
      else if (action === "connect")  await api.sendCommand(c.id, "display version");
      else if (action === "reboot")   await api.pushConfig(c.id, ["reboot"]);
    });
  } catch (e) {
    alert(`Action '${action}' échouée : ${e.message}`);
  }
}