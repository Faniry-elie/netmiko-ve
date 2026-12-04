import { api } from "../api.js";
import { setDevices, state } from "../../state.js";
import { withLoading } from "./loader.js";
import { showToast } from "./toast.js";

const $ = (id) => document.getElementById(id);

export function bindDialog() {
  $("btn-add").onclick = openDialog;
  $("dlg-cancel").onclick = closeDialog;
  $("dlg-ok").onclick = submitDevice;
  
  // Fermer avec la touche Echap
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $("ov").classList.contains("on")) closeDialog();
  });
}

function openDialog() { 
  // Réinitialiser le formulaire à l'ouverture
  $("n-name").value = "";
  $("n-ip").value = "";
  $("n-pw").value = "";
  $("n-name").style.borderColor = "#a0a0a0";
  $("n-ip").style.borderColor = "#a0a0a0";
  
  $("ov").classList.add("on"); 
  $("n-name").focus(); 
}

function closeDialog() { 
  $("ov").classList.remove("on"); 
}

async function submitDevice() {
  const name = $("n-name").value.trim();
  const ip = $("n-ip").value.trim();

  // 1. Validation basique
  let hasError = false;
  if (!name) { $("n-name").style.borderColor = "#d9363e"; hasError = true; }
  else { $("n-name").style.borderColor = "#a0a0a0"; }

  if (!ip) { $("n-ip").style.borderColor = "#d9363e"; hasError = true; }
  else { $("n-ip").style.borderColor = "#a0a0a0"; }

  if (hasError) {
    showToast("Veuillez remplir le nom et l'adresse IP.", "error");
    return;
  }

  const payload = {
    name: name,
    ip: ip,
    device_type: $("n-type").value,
    username: $("n-user").value.trim() || "admin",
    password: $("n-pw").value,
    group: "Siège", // On garde le groupe par défaut pour l'instant
  };

  try {
    // 2. Appel API avec loader sur le bouton
    await withLoading($("dlg-ok"), "Ajout…", async () => {
      await api.addDevice(payload);
      // Recharger la liste des équipements
      const list = await api.listDevices();
      setDevices(list);
    });
    
    // 3. Succès
    showToast(`Équipement '${name}' ajouté avec succès.`, "success");
    closeDialog();
  } catch (e) {
    // 4. Erreur (ex: doublon)
    showToast("Erreur lors de l'ajout : " + e.message, "error");
  }
}