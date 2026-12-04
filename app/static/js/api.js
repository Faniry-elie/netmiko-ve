import { ENDPOINTS } from "./config.js";
import { globalProgress } from "./ui/loader.js";
import { updateDeviceStatus } from "../state.js"; // <-- NOUVEL IMPORT

async function request(url, options = {}, opts = { showProgress: true }) {
  if (opts.showProgress) globalProgress.start();
  
  try {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  } catch (e) {
    // Si c'est une erreur de type 504 (Timeout Backend) ou réseau
    if (e.message.includes("504") || e.message.includes("504") || e.message.includes("Délai")) {
       // Si on a l'ID de l'équipement dans les options (on l'ajoutera ci-dessous)
       if (opts.deviceId) updateDeviceStatus(opts.deviceId, "down");
    }
    throw e;
  } finally {
    if (opts.showProgress) globalProgress.done();
  }
}

export const api = {
  listDevices:   ()          => request(ENDPOINTS.devices),
  addDevice:     (payload)   => request(ENDPOINTS.devices, { method: "POST", body: JSON.stringify(payload) }),
  
  // On passe l'ID de l'équipement pour pouvoir mettre à jour son statut en cas d'erreur
  sendCommand:   (deviceId, command) =>
      request(ENDPOINTS.command, { method: "POST", body: JSON.stringify({ device_id: deviceId, command }) }, { showProgress: true, deviceId })
        // Si ça réussit, on s'assure que le statut est "ok"
        .then((res) => { updateDeviceStatus(deviceId, "ok"); return res; }),

  pushConfig:    (deviceId, lines) =>
      request(ENDPOINTS.config,  { method: "POST", body: JSON.stringify({ device_id: deviceId, lines }) }, { showProgress: true, deviceId })
        .then((res) => { updateDeviceStatus(deviceId, "ok"); return res; }),

  backup:        (deviceId)  =>
      request(ENDPOINTS.backup,  { method: "POST", body: JSON.stringify({ device_id: deviceId }) }, { showProgress: true, deviceId })
        .then((res) => { updateDeviceStatus(deviceId, "ok"); return res; }),

  listBackups:   (deviceId)  => request(`${ENDPOINTS.devices}/${deviceId}/backups`),
  listTasks:     ()          => request(ENDPOINTS.tasks, {}, { showProgress: false }),
};