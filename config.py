import os

class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-change-me")
    DEVICES_FILE = os.environ.get("DEVICES_FILE", "devices.yaml")
    NETMIKO_TIMEOUT = int(os.environ.get("NETMIKO_TIMEOUT", "30"))
    NETMIKO_BANNER_TIMEOUT = int(os.environ.get("NETMIKO_BANNER_TIMEOUT", "30"))
    NETMIKO_GLOBAL_DELAY = float(os.environ.get("NETMIKO_GLOBAL_DELAY", "0.1"))
    MAX_TASKS = 500          # limite du journal en mémoire
    LIMITER_DEFAULT = "30 per minute"   # protection API