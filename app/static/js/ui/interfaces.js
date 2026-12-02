import { state, subscribe } from "../../state.js";
import { api } from "../api.js";

const $ = (id) => document.getElementById(id);

// Cache simple pour éviter les requêtes à chaque render
const cache = { deviceId: null, rows: [] };

export async function renderInterfaces() {
  const c = state.current;
  if (!c) return;

  if (!$("ifs")) {
    $("t-if").innerHTML = `
      <div class="scroll"><table>
        <thead><tr><th>Interface</th><th>Statut</th><th>Adresse IP</th><th>Description</th></tr></thead>
        <tbody id="ifs"></tbody>
      </table></div>`;
  }

  if (cache.deviceId !== c.id) {
    cache.deviceId = c.id;
    try {
      const { output } = await api.sendCommand(c.id, "show ip interface brief");
      cache.rows = parseInterfaces(output);
    } catch {
      cache.rows = [];
    }
  }

  $("ifs").innerHTML = cache.rows.length
    ? cache.rows.map((r) => `<tr>
        <td>${r.name}</td>
        <td class="${r.status === "up" ? "st-ok" : "st-er"}">${r.status}</td>
        <td>${r.ip}</td><td>${r.desc}</td></tr>`).join("")
    : `<tr><td colspan="4">Aucune donnée</td></tr>`;
}

// Parser tolérant pour sortie "show ip interface brief"
function parseInterfaces(raw) {
  return raw.split("\n").slice(1)
    .map((l) => l.trim().split(/\s+/))
    .filter((cols) => cols.length >= 4)
    .map((cols) => ({
      name: cols[0],
      ip: cols[1] || "—",
      status: cols[cols.length - 1] === "up" ? "up" : "down",
      desc: cols.slice(2, -1).join(" ") || "—",
    }));
}

export function bindInterfaces() { subscribe(renderInterfaces); }