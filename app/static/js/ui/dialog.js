import { api } from "../api.js";
import { setDevices } from "../../state.js";

const $ = (id) => document.getElementById(id);

export function bindDialog() {
  $("btn-add").onclick = openDialog;
  $("dlg-cancel").onclick = closeDialog;
  $("dlg-ok").onclick = submitDevice;
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeDialog());
}

function openDialog() { $("ov").classList.add("on"); $("n-name").focus(); }
function closeDialog() { $("ov").classList.remove("on"); }

async function submitDevice() {
  const payload = {
    name: $("n-name").value.trim(),
    ip: $("n-ip").value.trim(),
    device_type: $("n-type").value,
    username: $("n-user").value.trim() || "admin",
    password: $("n-pw").value,
    group: "Siège",
  };
  if (!payload.name || !payload.ip) {
    $("n-name").style.borderColor = $("n-ip").style.borderColor = "#d9363e";
    return;
  }
  try {
    await api.addDevice(payload);
    const list = await api.listDevices();
    setDevices(list);
    closeDialog();
  } catch (e) { alert("Erreur: " + e.message); }
}