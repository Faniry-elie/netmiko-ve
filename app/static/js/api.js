import { ENDPOINTS } from "./config.js";

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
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
  listTasks:     ()          => request(ENDPOINTS.tasks),
};