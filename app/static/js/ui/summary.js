import { state, subscribe } from "../../state.js";

const $ = (id) => document.getElementById(id);

function bars(label, value) {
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
  $("t-sum").innerHTML = `
    <div class="grid">
      <div class="box"><div class="ph">État</div>
        <table class="kv">
          <tr><td>Statut</td><td>${statusMap[c.status] || "—"}</td></tr>
          <tr><td>Type Netmiko</td><td>${c.device_type}</td></tr>
          <tr><td>Modèle</td><td>${c.model}</td></tr>
          <tr><td>Version OS</td><td>${c.version}</td></tr>
          <tr><td>Fonctionnement</td><td>${c.uptime}</td></tr>
          <tr><td>Groupe</td><td>${c.group}</td></tr>
        </table>
      </div>
      <div class="box"><div class="ph">Ressources</div>
        <div class="in">${bars("Utilisation CPU", c.cpu)}${bars("Utilisation mémoire", c.mem)}</div>
      </div>
    </div>`;
}

export function bindSummary() { subscribe(renderSummary); }