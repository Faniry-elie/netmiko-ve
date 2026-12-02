from flask import Flask
from config import Config
from .extensions import limiter

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Extensions
    limiter.init_app(app)

    # Blueprints
    from .blueprints.main import bp as main_bp
    from .blueprints.devices import bp as devices_bp
    from .blueprints.commands import bp as commands_bp
    from .blueprints.config_bp import bp as config_bp
    from .blueprints.tasks import bp as tasks_bp

    app.register_blueprint(main_bp)
    app.register_blueprint(devices_bp, url_prefix="/api/devices")
    app.register_blueprint(commands_bp, url_prefix="/api")
    app.register_blueprint(config_bp, url_prefix="/api")
    app.register_blueprint(tasks_bp, url_prefix="/api")

    # Gestion d'erreurs JSON globale
    @app.errorhandler(404)
    def not_found(e):
        return {"error": "Ressource introuvable"}, 404

    @app.errorhandler(500)
    def server_error(e):
        return {"error": "Erreur interne"}, 500

    return app