import { api } from "../api.js";

const $ = (id) => document.getElementById(id);

export function bindTasks() {
  const refresh = async () => {
    try {
      // On utilise api.listTasks() qui est configuré pour ne pas déclencher la barre globale
      const tasks = await api.listTasks();
      console.log("Tâches reçues :", tasks);
      $("tb").innerHTML = tasks.map((t) => `
        <tr>
          <td>${t.time}</td>
          <td>${t.device}</td>
          <td>${t.description}</td>
          <td class="${t.ok ? "st-ok" : "st-er"}">${t.status}</td>
        </tr>`).join("");
    } catch { 
      // Silencieux en cas d'erreur réseau passagère
    }
  };

  // Bouton pour plier/déplier le panneau
  const tgBtn = $("tg");
  if (tgBtn) {
    tgBtn.addEventListener("click", () => {
      const m = $("tasks").classList.toggle("min");
      tgBtn.textContent = m ? "▲" : "▼";
    });
  }

  // Ajout du point clignotant (Pulse) sur le titre "Tâches"
  const title = document.querySelector("#tasks .tt .sel");
  if (title && !title.querySelector(".tasks-pulse")) {
    const dot = document.createElement("span");
    dot.className = "tasks-pulse";
    // On l'insère avant le texte "Tâches"
    title.prepend(dot);
  }

  // Premier chargement immédiat
  refresh();
  
  // Rafraîchissement automatique toutes les 3 secondes
  setInterval(refresh, 3000);
}