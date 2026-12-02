import { state, subscribe } from "../../state.js";
import { api } from "../api.js";

const $ = (id) => document.getElementById(id);

export async function renderConfig() {
  const c = state.current;
  if (!c) return;

  if (!$("cfg")) {
    $("t-cfg").innerHTML = `
      <div class="row">
        <button class="btn pr" id="btn-push">Appliquer la configuration</button>
        <button class="btn" id="btn-backup-now">Sauvegarder maintenant</button>
      </div>
      <textarea id="cfg" spellcheck="false"></textarea>
      <div class="box" style="margin-top:8px">
        <div class="ph">Sauvegardes</div>
        <div class="scroll"><table>
          <thead><tr><th>Date</th><th>Fichier</th><th>Taille</th></tr></thead>
          <tbody id="bk"></tbody>
        </table></div>
      </div>`;

    $("btn-push").onclick = pushConfig;
    $("btn-backup-now").onclick = backupNow;
  }

  $("cfg").value = c.device_type === "cisco_ios"
    ? "interface GigabitEthernet0/2\n description Poste admin\n switchport access vlan 20\n no shutdown"
    : "! Saisissez les lignes de configuration";

  await loadBackups(c.id);
}

async function loadBackups(deviceId) {
  try {
    const list = await api.listBackups(deviceId);
    $("bk").innerHTML = list.length
      ? list.map((b) => `<tr><td>${b.date}</td><td>${b.file}</td><td>${b.size}</td></tr>`).join("")
      : `<tr><td colspan="3">Aucune sauvegarde</td></tr>`;
  } catch {
    $("bk").innerHTML = `<tr><td colspan="3">Erreur de chargement</td></tr>`;
  }
}

async function pushConfig() {
  const c = state.current;
  const lines = $("cfg").value.split("\n").map((l) => l.trim()).filter(Boolean);
  try {
    const { output } = await api.pushConfig(c.id, lines);
    alert("Configuration appliquée :\n" + output);
  } catch (e) { alert("Erreur: " + e.message); }
}

async function backupNow() {
  try {
    await api.backup(state.current.id);
    await loadBackups(state.current.id);
  } catch (e) { alert("Erreur: " + e.message); }
}

export function bindConfigTab() { subscribe(renderConfig); }