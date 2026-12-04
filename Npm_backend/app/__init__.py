import psycopg2
from flask import Flask
from flask_migrate import Migrate
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from config import Config
from dotenv import load_dotenv
from flask_cors import CORS
from flask_executor import Executor

db = SQLAlchemy()
#bcrypt = Bcrypt()
jwt = JWTManager()
migrate = Migrate()


def create_app():
    load_dotenv()

    app = Flask(__name__)
   
    app.config.from_object(Config)
    CORS(app, resources={r"/*": {"origins": "*"}})  # or restrict to your frontend port
   

    # Initialize Flask extensions
    db.init_app(app)
    jwt.init_app(app)
    migrate.init_app(app, db)

     # Initialize Flask-Executor
    executor = Executor(app)
    
    # Store executor in app context
    app.executor = executor

    # Direct psycopg2 connection (useful for raw queries)
    try:
        conn = psycopg2.connect(
            dbname=Config.DB_NAME,
            user=Config.DB_USER,
            password=Config.DB_PASSWORD,
            host=Config.DB_HOST,
            port=Config.DB_PORT
        )
        print("PostgreSQL Connected Successfully!")
    except Exception as e:
        print(f"Database Connection Failed: {e}")

    with app.app_context():
        from app import models
        db.create_all()
   

    return app
