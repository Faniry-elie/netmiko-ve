from flask import Blueprint, jsonify
from app.services import task_service

bp = Blueprint("tasks", __name__)

@bp.get("/tasks")
def list_tasks():
    return jsonify(task_service.list())