from flask import Blueprint, jsonify, request
from app.models import load_devices
from app.services import netmiko_service, task_service
from app.extensions import limiter

bp = Blueprint("commands", __name__)

@bp.post("/command")
@limiter.limit("60 per minute")
def run_command():
    payload = request.get_json(force=True) or {}
    did = payload.get("device_id")
    cmd = (payload.get("command") or "").strip()
    if not cmd:
        return jsonify({"error": "Commande vide"}), 400

    device = next((d for d in load_devices() if d.id == did), None)
    if not device:
        return jsonify({"error": "Équipement introuvable"}), 404

    try:
        output = netmiko_service.send_command(device, cmd)
        task_service.add(f"Commande : {cmd}", device.name, True)
        return jsonify({"output": output})
    except TimeoutError as e:
        task_service.add(f"Commande : {cmd}", device.name, False, str(e))
        return jsonify({"error": str(e)}), 504
    except PermissionError as e:
        task_service.add(f"Commande : {cmd}", device.name, False, str(e))
        return jsonify({"error": str(e)}), 401
    except Exception as e:
        task_service.add(f"Commande : {cmd}", device.name, False, str(e))
        return jsonify({"error": str(e)}), 500