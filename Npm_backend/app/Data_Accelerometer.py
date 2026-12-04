from flask import Blueprint, request, jsonify
from flask_jwt_extended import get_jwt, jwt_required, get_jwt_identity
from app.models import db, User, Data_Accelerometer
from datetime import datetime, timedelta
from flask_jwt_extended import  jwt_required 

acc_bp = Blueprint('acc_bp', __name__)


def get_accel_by_user_id(user_id):
    data = Data_Accelerometer.query.filter_by(user_id=user_id).order_by(Data_Accelerometer.timestamp.desc()).all()
    return [d.to_dict() for d in data]

def get_accel_by_user_id_and_hours(user_id, hours):
    threshold = datetime.utcnow() - timedelta(hours=hours)
    data = Data_Accelerometer.query.filter(
        Data_Accelerometer.user_id == user_id,
        Data_Accelerometer.timestamp >= threshold
    ).order_by(Data_Accelerometer.timestamp.desc()).all()
    return [d.to_dict() for d in data]

def get_accel_by_user_id_for_today(user_id):
    now = datetime.utcnow()
    start_of_day = datetime(now.year, now.month, now.day)
    data = Data_Accelerometer.query.filter(
        Data_Accelerometer.user_id == user_id,
        Data_Accelerometer.timestamp >= start_of_day
    ).order_by(Data_Accelerometer.timestamp.desc()).all()
    return [d.to_dict() for d in data]

def get_accel_by_user_id_timespan(user_id, start, stop=None):
    try:
        start_time = datetime.fromisoformat(start)
        if stop:
            stop_time = datetime.fromisoformat(stop)
            data = Data_Accelerometer.query.filter(
                Data_Accelerometer.user_id == user_id,
                Data_Accelerometer.timestamp >= start_time,
                Data_Accelerometer.timestamp <= stop_time
            ).order_by(Data_Accelerometer.timestamp.desc()).all()
        else:
            data = Data_Accelerometer.query.filter(
                Data_Accelerometer.user_id == user_id,
                Data_Accelerometer.timestamp >= start_time
            ).order_by(Data_Accelerometer.timestamp.desc()).all()
        return [d.to_dict() for d in data]
    except ValueError:
        return {"error": "Invalid datetime format. Use ISO 8601 (e.g., '2025-05-29T14:30:00')"}
    
@acc_bp.route("/accel/user/<int:user_id>", methods=["GET"])
@jwt_required()
def api_accel_by_user_id(user_id):
    return jsonify(get_accel_by_user_id(user_id)), 200

@acc_bp.route("/accel/user/<int:user_id>/last/<int:hours>h", methods=["GET"])
@jwt_required()
def api_accel_by_user_id_and_hours(user_id, hours):
    return jsonify(get_accel_by_user_id_and_hours(user_id, hours)), 200

@acc_bp.route("/accel/user/<int:user_id>/today", methods=["GET"])
@jwt_required()
def api_accel_by_user_id_today(user_id):
    return jsonify(get_accel_by_user_id_for_today(user_id)), 200

@acc_bp.route("/accel/user/<int:user_id>/timespan", methods=["GET"])
@jwt_required()
def api_accel_by_user_id_timespan(user_id):
    start = request.args.get("start")
    stop = request.args.get("stop")
    if not start:
        return jsonify({"error": "Missing 'start' parameter"}), 400
    return jsonify(get_accel_by_user_id_timespan(user_id, start, stop)), 200