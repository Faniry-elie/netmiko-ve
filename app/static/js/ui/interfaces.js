import { state, subscribe } from "../../state.js";
import { api } from "../api.js";
import { withProgress, skeletonRows } from "./loader.js"; // <-- Vérifiez que c'est bien "./loader.js"
const $ = (id) => document.getElementById(id);

const cache = { deviceId: null, rows: [] };

export async function renderInterfaces() {
  const c = state.current;
  if (!c) return;

  // 1. Création de la structure
  if (!$("ifs")) {
    $("t-if").innerHTML = `
      <div class="scroll"><table>
        <thead><tr><th>Interface</th><th>Statut</th><th>Adresse IP</th><th>Description</th></tr></thead>
        <tbody id="ifs"></tbody>
      </table></div>`;
  }

  // 2. Chargement
  if (cache.deviceId !== c.id) {
    cache.deviceId = c.id;
    
    // Affichage des skeletons instantanément
    $("ifs").innerHTML = skeletonRows(4, 4);

    await withProgress($("ifs").closest(".scroll"), async () => {
      try {
        let cmd = "show ip interface brief"; // Défaut Cisco
        
        if (c.device_type === "huawei") {
          cmd = "display ip interface brief";
        } else if (c.device_type === "juniper_junos") {
          cmd = "show interfaces terse";
        } else if (c.device_type === "mikrotik_routeros") {
          cmd = "/ip address print";
        }

        const { output } = await api.sendCommand(c.id, cmd);
        cache.rows = parseInterfaces(output, c.device_type);
      } catch (err) {
        console.error("Erreur interfaces:", err);
        cache.rows = [];
      }
    }, { message: "Récupération des interfaces…" });
  }

  // 3. Affichage final
  $("ifs").innerHTML = cache.rows.length
    ? cache.rows.map((r) => `<tr>
        <td>${r.name}</td>
        <td class="${r.status.toLowerCase() === "up" ? "st-ok" : "st-er"}">${r.status}</td>
        <td>${r.ip}</td><td>${r.desc}</td></tr>`).join("")
    : `<tr><td colspan="4" style="text-align:center">Aucune interface ou erreur de commande.</td></tr>`;
}

// Parser amélioré Huawei / Cisco
function parseInterfaces(raw, deviceType) {
  if (!raw || raw.includes("Error:") || raw.includes("Unrecognized")) return [];
  
  const lines = raw.split("\n");
  const rows = [];

  if (deviceType === "huawei") {
    let startParsing = false;
    for (let line of lines) {
      line = line.trim();
      if (line.startsWith("Interface") && line.includes("IP Address")) {
        startParsing = true; continue;
      }
      if (!startParsing || !line || line.startsWith("---")) continue;
      
      const cols = line.split(/\s+/);
      if (cols.length >= 3) {
        rows.push({
          name: cols[0],
          ip: cols[1] || "—",
          status: (cols[2] === "up" && cols[3] === "up") ? "up" : "down",
          desc: "—"
        });
      }
    }
  } else {
    let startParsing = false;
    for (let line of lines) {
      line = line.trim();
      if (line.startsWith("Interface") && line.includes("IP-Address")) { startParsing = true; continue; }
      if (!startParsing || !line || line.startsWith("---")) continue;
      
      const cols = line.split(/\s+/);
      if (cols.length >= 4) {
        rows.push({
          name: cols[0],
          ip: cols[1] || "—",
          status: cols[cols.length - 2] === "up" ? "up" : "down",
          desc: cols.slice(5).join(" ") || "—",
        });
      }
    }
  }
  return rows;
}

export function bindInterfaces() { subscribe(renderInterfaces); }