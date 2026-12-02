from netmiko import ConnectHandler
from netmiko.exceptions import (
    NetmikoAuthenticationException,
    NetmikoTimeoutException,
)
from datetime import datetime
import logging

log = logging.getLogger(__name__)

class NetmikoService:
    def __init__(self):
        self.backup_store = {}   # { device_name: [ {date, file, size, content} ] }

    def _connect(self, device):
        return ConnectHandler(**device.to_netmiko())

    def send_command(self, device, command: str) -> str:
        try:
            with self._connect(device) as conn:
                return conn.send_command(command, read_timeout=30)
        except NetmikoTimeoutException:
            raise TimeoutError(f"Délai dépassé vers {device.ip}")
        except NetmikoAuthenticationException:
            raise PermissionError("Authentification échouée")
        except Exception as e:
            log.exception("Netmiko send_command error")
            raise RuntimeError(str(e))

    def send_config_set(self, device, config_lines: list[str]) -> str:
        try:
            with self._connect(device) as conn:
                return conn.send_config_set(config_lines)
        except NetmikoTimeoutException:
            raise TimeoutError(f"Délai dépassé vers {device.ip}")
        except NetmikoAuthenticationException:
            raise PermissionError("Authentification échouée")
        except Exception as e:
            log.exception("Netmiko send_config_set error")
            raise RuntimeError(str(e))

    def backup(self, device):
        show_cmd = {
            "cisco_ios": "show running-config",
            "arista_eos": "show running-config",
            "huawei": "display current-configuration",
            "juniper_junos": "show configuration | display set",
            "mikrotik_routeros": "/export",
        }.get(device.device_type, "show running-config")

        content = self.send_command(device, show_cmd)
        date = datetime.utcnow().strftime("%Y-%m-%d %H:%M")
        fname = f"{device.name}_{datetime.utcnow().strftime('%Y-%m-%d')}.cfg"
        entry = {
            "date": date,
            "file": fname,
            "size": f"{len(content)//1024 or 1} Ko",
            "content": content,
        }
        self.backup_store.setdefault(device.name, []).insert(0, entry)
        return entry

    def list_backups(self, device_name: str):
        return [
            {k: v for k, v in b.items() if k != "content"}
            for b in self.backup_store.get(device_name, [])
        ]