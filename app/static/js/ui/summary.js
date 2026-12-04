import { state, subscribe } from "../../state.js";
import { api } from "../api.js";
import { withLoading } from "./loader.js";
import { showToast } from "./toast.js";

const $ = (id) => document.getElementById(id);

// Fonction utilitaire pour dessiner les barres
function renderBars(label, value) {
  return `${label}
    <div class="bar"><i style="width:${value}%"></i><span>${value} %</span></div>`;
}

export function renderSummary() {
  const c = state.current;
  if (!c) return;

  $("ttl").textContent = `Équipement '${c.name}' (${c.ip})`;

  const statusMap = {
    ok:   '<span class="st-ok">● Joignable</span>',
    warn: '<span class="st-wn">● Charge élevée</span>',
    down: '<span class="st-er">● Injoignable</span>',
  };

  // On injecte le bouton "Actualiser" dans l'entête de la boîte "État"
  $("t-sum").innerHTML = `
    <div class="grid">
      <div class="box">
        <div class="ph">
          État 
          <button class="btn" id="btn-refresh-sum" style="margin-left:auto; height:24px; padding:0 8px; font-size:12px;">↻ Actualiser</button>
        </div>
        <table class="kv">
          <tr><td>Statut</td><td>${statusMap[c.status] || "—"}</td></tr>
          <tr><td>Type Netmiko</td><td>${c.device_type}</td></tr>
          <tr><td>Modèle</td><td id="sum-model">${c.model}</td></tr>
          <tr><td>Version OS</td><td id="sum-version">${c.version}</td></tr>
          <tr><td>Fonctionnement</td><td id="sum-uptime">${c.uptime}</td></tr>
          <tr><td>Groupe</td><td>${c.group}</td></tr>
        </table>
      </div>
      <div class="box"><div class="ph">Ressources</div>
        <div class="in">${renderBars("Utilisation CPU", c.cpu)}${renderBars("Utilisation mémoire", c.mem)}</div>
      </div>
    </div>`;

  // On attache l'événement au bouton
  $("btn-refresh-sum").onclick = refreshSummary;
}

// ... (imports existants, n'oubliez pas d'importer showToast) ...

async function refreshSummary() {
  const c = state.current;
  if (!c) return;
  
  // NOUVEAU : Si on sait déjà qu'il est down, on ne tente même pas la commande
  if (c.status === "down") {
    showToast("L'équipement est injoignable. Vérifiez son alimentation.", "error");
    return;
  }

  const btn = $("btn-refresh-sum");
  
  try {
    await withLoading(btn, "Actualisation…", async () => {
      const cmd = c.device_type === "huawei" ? "display version" : "show version";
      const { output } = await api.sendCommand(c.id, cmd);
      
      // ... (le reste de votre code de parsing existant) ...
      // Extraction basique des infos (Uptime / Version)
      let uptime = "—";
      let version = c.version;

      if (c.device_type === "huawei") {
        // Exemple : "Huawei Versatile Routing Platform Software ... VRP (R) software, Version 5.170"
        // Exemple : "System uptime is 10 days, 2 hours, 30 minutes"
        const vMatch = output.match(/Version\s+([^\s,]+)/i);
        const uMatch = output.match(/uptime is\s+(.+)/i);
        if (vMatch) version = vMatch[1];
        if (uMatch) uptime = uMatch[1].replace(/\n/g, "").trim();
      } else {
        // Cisco: "Cisco IOS Software, Version 15.2(7)E3"
        const vMatch = output.match(/Version\s+([^\s,]+)/i);
        const uMatch = output.match(/uptime is\s+(.+)/i);
        if (vMatch) version = vMatch[1];
        if (uMatch) uptime = uMatch[1].replace(/\n/g, "").trim();
      }

      // Mise à jour de l'interface
      $("sum-version").textContent = version;
      $("sum-uptime").textContent = uptime;

      showToast("Informations actualisées.", "success");
    });
  } catch (e) {
    showToast("Erreur d'actualisation : " + e.message, "error");
  }
}

export function bindSummary() { subscribe(renderSummary); }