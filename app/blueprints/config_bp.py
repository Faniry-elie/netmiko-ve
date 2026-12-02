from flask import Blueprint, jsonify, request
from app.models import load_devices
from app.services import netmiko_service, task_service
from app.extensions import limiter

bp = Blueprint("config_bp", __name__)

@bp.post("/config")
@limiter.limit("20 per minute")
def push_config():
    payload = request.get_json(force=True) or {}
    did = payload.get("device_id")
    lines = payload.get("lines") or []
    if not lines:
        return jsonify({"error": "Aucune ligne de configuration"}), 400

    device = next((d for d in load_devices() if d.id == did), None)
    if not device:
        return jsonify({"error": "Équipement introuvable"}), 404

    try:
        out = netmiko_service.send_config_set(device, lines)
        task_service.add("Application de la configuration", device.name, True)
        return jsonify({"output": out})
    except Exception as e:
        task_service.add("Application de la configuration", device.name, False, str(e))
        return jsonify({"error": str(e)}), 500

@bp.post("/backup")
@limiter.limit("20 per minute")
def backup():
    payload = request.get_json(force=True) or {}
    did = payload.get("device_id")
    device = next((d for d in load_devices() if d.id == did), None)
    if not device:
        return jsonify({"error": "Équipement introuvable"}), 404
    try:
        entry = netmiko_service.backup(device)
        task_service.add("Sauvegarde de la configuration", device.name, True)
        return jsonify({k: v for k, v in entry.items() if k != "content"})
    except Exception as e:
        task_service.add("Sauvegarde de la configuration", device.name, False, str(e))
        return jsonify({"error": str(e)}), 500