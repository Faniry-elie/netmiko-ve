import { state, subscribe } from "../../state.js";
import { api } from "../api.js";
import { withLoading, skeletonRows } from "./loader.js";
import { showToast } from "./toast.js";


const $ = (id) => document.getElementById(id);

export async function renderConfig() {
  const c = state.current;
  if (!c) return;

  // 1. Création de l'interface si elle n'existe pas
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

  // 2. Pré-remplir la zone de texte selon l'équipement
  $("cfg").value = c.device_type === "cisco_ios"
    ? "interface GigabitEthernet0/2\n description Poste admin\n switchport access vlan 20\n no shutdown"
    : "! Saisissez ici les lignes de configuration\n! (send_config_set)";

  // 3. Charger la liste des sauvegardes
  await loadBackups(c.id);
}

async function loadBackups(deviceId) {
  // Afficher les squelettes de chargement
  $("bk").innerHTML = skeletonRows(3, 3);
  
  try {
    const list = await api.listBackups(deviceId);
    $("bk").innerHTML = list.length
      ? list.map((b) => `<tr><td>${b.date}</td><td>${b.file}</td><td>${b.size}</td></tr>`).join("")
      : `<tr><td colspan="3" style="text-align:center">Aucune sauvegarde</td></tr>`;
  } catch (err) {
    $("bk").innerHTML = `<tr><td colspan="3" style="text-align:center" class="st-er">Erreur de chargement</td></tr>`;
  }
}


// ... (code existant pour renderConfig et loadBackups) ...

async function pushConfig() {
  const c = state.current;
  const lines = $("cfg").value.split("\n").map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return;

  try {
    const { output } = await withLoading($("btn-push"), "Application…", () =>
      api.pushConfig(c.id, lines)
    );
    // 2. Remplacez l'alert par :
    showToast("Configuration appliquée avec succès.", "success");
    // (Vous pouvez aussi logguer 'output' dans la console si besoin)
  } catch (e) {
    showToast("Erreur d'application : " + e.message, "error");
  }
}

async function backupNow() {
  try {
    await withLoading($("btn-backup-now"), "Sauvegarde…", () =>
      api.backup(state.current.id)
    );
    await loadBackups(state.current.id);
    // 3. Ajoutez un toast de succès
    showToast("Sauvegarde effectuée.", "success");
  } catch (e) {
    showToast("Erreur de sauvegarde : " + e.message, "error");
  }
}

export function bindConfigTab() { subscribe(renderConfig); }