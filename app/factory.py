from flask import Flask
from flask_cors import CORS

from app.configure.config import Conf
from app.routes.planner import planner_bp # Assuming this is defined elsewhere

def create_app():
    app = Flask(__name__)
    app.config.from_object(Conf)
    CORS(app)


    # Register blueprints
    app.register_blueprint(planner_bp)
    print("planner is working")

    @app.route("/")
    def home():
        return {"message": "Backend is working"}

    return app