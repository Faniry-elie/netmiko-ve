export const ENDPOINTS = {
  devices:  "/api/devices",
  command:  "/api/command",
  config:   "/api/config",
  backup:   "/api/backup",
  tasks:    "/api/tasks",
};

export const CMD_TEMPLATES = {
  cisco_ios:          ["show version", "show ip interface brief", "show running-config"],
  arista_eos:         ["show version", "show interfaces status", "show running-config"],
  juniper_junos:      ["show version", "show interfaces terse", "show configuration"],
  mikrotik_routeros:  ["/system resource print", "/ip address print", "/export"],
  huawei:             ["display version", "display ip interface brief", "display current-configuration"],
};

export const MENU = [
  ["sum", "Résumé", "▤"],
  ["cmd", "Console", ">_"],
  ["cfg", "Configuration", "⚙"],
  ["if",  "Interfaces", "⇄"],
];