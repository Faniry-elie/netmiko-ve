import { state } from "../../state.js";
import { api } from "../api.js";
import { withLoading } from "./loader.js";
import { showToast } from "./toast.js";

export function bindActions() {
  document.querySelectorAll("#bar [data-action]").forEach((btn) => {
    btn.addEventListener("click", (e) => handleAction(btn.dataset.action, e.currentTarget));
  });
}

async function handleAction(action, button) {
  const c = state.current;
  if (!c) return;

  if (action === "reboot" && !confirm(`Redémarrer ${c.name} ?`)) return;

  // 1. Traduction du nom technique en nom lisible
  const actionNames = {
    connect: "La connexion",
    backup: "La sauvegarde",
    reboot: "Le redémarrage"
  };
  const readableName = actionNames[action] || "L'action";

  const labels = {
    connect: "Connexion…",
    backup: "Sauvegarde…",
    reboot: "Redémarrage…"
  };

  try {
    await withLoading(button, labels[action] || "Patientez…", async () => {
      if (action === "backup") {
        await api.backup(c.id);
        showToast("Sauvegarde réussie.", "success");
      } else if (action === "connect") {
        await api.sendCommand(c.id, "display version");
        showToast("Connexion établie.", "success");
      } else if (action === "reboot") {
        await api.pushConfig(c.id, ["reboot"]); 
        showToast("Commande de redémarrage envoyée.", "success");
      }
    });
  } catch (e) {
    // 2. Nettoyage du message d'erreur pour l'utilisateur
    let errorMsg = e.message;
    if (errorMsg.includes("NetmikoTimeoutException") || errorMsg.includes("Délai dépassé")) {
      errorMsg = "L'équipement ne répond pas (délai dépassé).";
    } else if (errorMsg.includes("Authentication") || errorMsg.includes("Authentification")) {
      errorMsg = "Identifiants refusés par l'équipement.";
    } else if (errorMsg.includes("timeout")) {
      errorMsg = "Le serveur a mis trop de temps à répondre.";
    }

    // 3. Message final clair
    showToast(`${readableName} a échoué : ${errorMsg}`, "error");
  }
}