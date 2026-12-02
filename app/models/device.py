from dataclasses import dataclass, field, asdict
from typing import Optional
import yaml, os
from flask import current_app

@dataclass
class Device:
    id: int
    name: str
    ip: str
    device_type: str
    group: str = "Siège"
    username: str = "admin"
    password: str = ""
    port: int = 22
    model: str = "—"
    version: str = "—"
    uptime: str = "—"
    cpu: int = 0
    mem: int = 0
    status: str = "ok"        # ok | warn | down

    def to_public(self):
        d = asdict(self)
        d.pop("password", None)   # ne jamais exposer le mot de passe
        return d

    def to_netmiko(self):
        return {
            "device_type": self.device_type,
            "host": self.ip,
            "username": self.username,
            "password": self.password,
            "port": self.port,
            "timeout": current_app.config["NETMIKO_TIMEOUT"],
            "banner_timeout": current_app.config["NETMIKO_BANNER_TIMEOUT"],
            "global_delay_factor": current_app.config["NETMIKO_GLOBAL_DELAY"],
            "disabled_algorithms": {"kex": ["rsa-sha2-256", "rsa-sha2-512"]},
            "fast_cli": False,
        }

def _path():
    return os.path.join(
        os.path.dirname(os.path.dirname(os.path.dirname(__file__))),
        current_app.config["DEVICES_FILE"],
    )

def load_devices():
    p = _path()
    if not os.path.exists(p):
        return []
    with open(p, encoding="utf-8") as f:
        raw = yaml.safe_load(f) or []
    return [Device(**item) for item in raw]

def save_devices(devices):
    with open(_path(), "w", encoding="utf-8") as f:
        yaml.safe_dump([asdict(d) for d in devices], f, allow_unicode=True)