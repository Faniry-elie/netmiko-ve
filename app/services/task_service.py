from collections import deque
from datetime import datetime
from threading import Lock

class TaskService:
    def __init__(self, max_tasks=500):
        self._tasks = deque(maxlen=max_tasks)
        self._lock = Lock()
        self._next_id = 1

    def add(self, description, device, ok=True, detail=""):
        with self._lock:
            task = {
                "id": self._next_id,
                "time": datetime.utcnow().strftime("%H:%M:%S"),
                "device": device,
                "user": "admin@local",
                "description": description,
                "status": "OK" if ok else f"Erreur : {detail or 'inconnue'}",
                "ok": ok,
            }
            self._tasks.appendleft(task)
            self._next_id += 1
            return task

    def list(self, limit=100):
        return list(self._tasks)[:limit]