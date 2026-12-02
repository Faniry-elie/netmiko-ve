from flask import Blueprint, jsonify, request
from app.models import load_devices, save_devices, Device
from app.services import netmiko_service
from app.extensions import limiter

bp = Blueprint("devices", __name__)

@bp.get("")
@limiter.limit("60 per minute")
def list_devices():
    return jsonify([d.to_public() for d in load_devices()])

@bp.post("")
@limiter.limit("10 per minute")
def add_device():
    data = request.get_json(force=True) or {}
    required = ("name", "ip", "device_type")
    if not all(data.get(k) for k in required):
        return jsonify({"error": "Champs manquants: name, ip, device_type"}), 400

    devices = load_devices()
    new = Device(
        id=max([d.id for d in devices], default=0) + 1,
        name=data["name"],
        ip=data["ip"],
        device_type=data["device_type"],
        group=data.get("group", "Siège"),
        username=data.get("username", "admin"),
        password=data.get("password", ""),
    )
    devices.append(new)
    save_devices(devices)
    return jsonify(new.to_public()), 201

@bp.get("/<int:did>/backups")
def list_backups(did):
    devices = load_devices()
    dev = next((d for d in devices if d.id == did), None)
    if not dev:
        return jsonify({"error": "Équipement inconnu"}), 404
    return jsonify(netmiko_service.list_backups(dev.name))