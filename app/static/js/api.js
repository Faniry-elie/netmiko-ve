import { ENDPOINTS } from "./config.js";
import { globalProgress } from "./ui/loader.js";

// Ajout d'un 3ème paramètre "opts" pour contrôler la barre globale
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
  } finally {
    if (opts.showProgress) globalProgress.done();
  }
}

export const api = {
  listDevices:   ()          => request(ENDPOINTS.devices),
  addDevice:     (payload)   => request(ENDPOINTS.devices, { method: "POST", body: JSON.stringify(payload) }),
  sendCommand:   (deviceId, command) =>
      request(ENDPOINTS.command, { method: "POST", body: JSON.stringify({ device_id: deviceId, command }) }),
  pushConfig:    (deviceId, lines) =>
      request(ENDPOINTS.config,  { method: "POST", body: JSON.stringify({ device_id: deviceId, lines }) }),
  backup:        (deviceId)  =>
      request(ENDPOINTS.backup,  { method: "POST", body: JSON.stringify({ device_id: deviceId }) }),
  listBackups:   (deviceId)  => request(`${ENDPOINTS.devices}/${deviceId}/backups`),
  
  // ⬇️ MODIFICATION ICI : On désactive la barre pour le polling des tâches ⬇️
  listTasks:     ()          => request(ENDPOINTS.tasks, {}, { showProgress: false }),
};