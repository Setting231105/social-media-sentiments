from flask import Flask
from flask_cors import CORS
from config import config
import os


def create_app(config_name='default'):
    app = Flask(__name__)
    app.config.from_object(config[config_name])

    # Enable CORS
    CORS(app)

    # Ensure directories exist
    os.makedirs(os.path.join(app.root_path, 'static', 'css'), exist_ok=True)
    os.makedirs(os.path.join(app.root_path, 'static', 'js'), exist_ok=True)
    os.makedirs(os.path.join(app.root_path, 'static', 'images'), exist_ok=True)
    os.makedirs(os.path.join(app.root_path, 'templates', 'components'), exist_ok=True)
    os.makedirs(os.path.join(app.root_path, 'templates', 'errors'), exist_ok=True)

    # Register blueprints
    from app.routes.api import api_bp
    from app.routes.health import health_bp
    from app.routes.dashboard import dashboard_bp
    from app.routes.auth import auth_bp

    app.register_blueprint(api_bp, url_prefix='/api/v1')
    app.register_blueprint(health_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(auth_bp, url_prefix='/auth')

    # Register error handlers
    register_error_handlers(app)

    # Load model when app starts
    with app.app_context():
        from app.models.model_manager import ModelManager
        app.model_manager = ModelManager()
        app.model_manager.load_models()

    return app


def register_error_handlers(app):
    @app.errorhandler(404)
    def not_found(error):
        return render_template('errors/404.html'), 404

    @app.errorhandler(500)
    def internal_error(error):
        return render_template('errors/500.html'), 500