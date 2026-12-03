import { state, subscribe } from "../../state.js";
import { CMD_TEMPLATES } from "../config.js";
import { api } from "../api.js";
import { withLoading } from "./loader.js";

const $ = (id) => document.getElementById(id);
const getTerm = () => $("term");

export function renderConsole() {
  const c = state.current;
  if (!c) return;

  // Évite d'écraser le contenu à chaque re-render global
  if (!getTerm()) {
    $("t-cmd").innerHTML = `
      <div class="row">
        <select id="tpl"></select>
        <input class="cmd" id="cmd" placeholder="ex. show ip interface brief" autocomplete="off">
        <button class="btn pr" id="btn-send">Envoyer</button>
        <button class="btn" id="btn-clear">Effacer</button>
      </div>
      <div id="term" role="log"></div>`;

    $("tpl").innerHTML =
      `<option value="">— Commandes fréquentes —</option>` +
      (CMD_TEMPLATES[c.device_type] || []).map((x) => `<option>${x}</option>`).join("");

    $("tpl").onchange = (e) => { if (e.target.value) $("cmd").value = e.target.value; };
    $("cmd").addEventListener("keydown", (e) => { if (e.key === "Enter") sendCommand(); });
    $("btn-send").onclick = sendCommand;
    $("btn-clear").onclick = () => { getTerm().textContent = ""; };

    getTerm().innerHTML =
      `<span class="p">Session Netmiko prête — device_type='${c.device_type}', host='${c.ip}'</span>\n`;
  }
}

async function sendCommand() {
  const c = state.current;
  const cmd = $("cmd").value.trim();
  if (!c || !cmd) return;

  // 1. Afficher la commande tapée
  appendLine(`<span class="p">${c.name}#</span> ${escapeHtml(cmd)}`);
  $("cmd").value = "";

  // 2. Ajouter la ligne d'attente animée (le curseur clignote grâce au CSS du Bloc 1)
  const pendingEl = document.createElement("div");
  pendingEl.className = "term-pending";
  pendingEl.textContent = "Exécution en cours";
  getTerm().appendChild(pendingEl);
  getTerm().scrollTop = getTerm().scrollHeight;

  // 3. Lancer l'appel API avec le bouton en mode chargement
  try {
    const { output } = await withLoading($("btn-send"), "Envoi…", () =>
      api.sendCommand(c.id, cmd), { global: false }); // global:false car la barre orange n'est pas nécessaire ici
    
    // 4. Succès : on enlève l'attente et on affiche la réponse
    pendingEl.remove();
    appendText(output + "\n");
  } catch (err) {
    // 5. Erreur : on enlève l'attente et on affiche l'erreur
    pendingEl.remove();
    appendText(`Erreur: ${err.message}\n`);
  }
}

// Fonctions utilitaires pour le terminal
function appendText(t) { 
  const t0 = getTerm(); 
  t0.insertAdjacentText("beforeend", t); 
  t0.scrollTop = t0.scrollHeight; 
}

function appendLine(h) { 
  const t0 = getTerm(); 
  t0.insertAdjacentHTML("beforeend", h + "\n"); 
  t0.scrollTop = t0.scrollHeight; 
}

function escapeHtml(s) { 
  return s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])); 
}

export function bindConsole() { subscribe(renderConsole); }