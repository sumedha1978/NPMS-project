from flask import Blueprint, request, jsonify
from flask_jwt_extended import get_jwt, jwt_required, get_jwt_identity
from app.models import db, User, Data_Flex
from datetime import datetime, timedelta
from flask_jwt_extended import  jwt_required 

flex_bp = Blueprint('flex_bp', __name__)



def get_by_user_id(user_id):
    data = Data_Flex.query.filter_by(user_id=user_id).order_by(Data_Flex.timestamp.desc()).all()
    return [d.to_dict() for d in data]


def get_by_user_id_and_hours(user_id, hours):
    time_threshold = datetime.utcnow() - timedelta(hours=hours)
    data = Data_Flex.query.filter(
        Data_Flex.user_id == user_id,
        Data_Flex.timestamp >= time_threshold
    ).order_by(Data_Flex.timestamp.desc()).all()
    return [d.to_dict() for d in data]

def get_by_user_id_for_today(user_id):
    now = datetime.utcnow()
    start_of_day = datetime(now.year, now.month, now.day)
    data = Data_Flex.query.filter(
        Data_Flex.user_id == user_id,
        Data_Flex.timestamp >= start_of_day
    ).order_by(Data_Flex.timestamp.desc()).all()
    return [d.to_dict() for d in data]

def get_by_user_id_timespan(user_id, start, stop=None):
    try:
        # Parse start and optional stop timestamps
        start_time = datetime.fromisoformat(start)
        if stop:
            stop_time = datetime.fromisoformat(stop)
            data = Data_Flex.query.filter(
                Data_Flex.user_id == user_id,
                Data_Flex.timestamp >= start_time,
                Data_Flex.timestamp <= stop_time
            ).order_by(Data_Flex.timestamp.desc()).all()
        else:
            data = Data_Flex.query.filter(
                Data_Flex.user_id == user_id,
                Data_Flex.timestamp >= start_time
            ).order_by(Data_Flex.timestamp.desc()).all()

        return [d.to_dict() for d in data]
    except ValueError:
        return {"error": "Invalid datetime format. Use ISO 8601 (e.g., '2025-05-29T14:30:00')"}


   
@flex_bp.route("/data/user/<int:user_id>", methods=["GET"])
@jwt_required()
def api_get_by_user_id(user_id):
    return jsonify(get_by_user_id(user_id)), 200

@flex_bp.route("/data/user/<int:user_id>/last/<int:hours>h", methods=["GET"])
@jwt_required()
def api_get_by_user_id_and_hours(user_id, hours):
    return jsonify(get_by_user_id_and_hours(user_id, hours)), 200

@flex_bp.route("/data/user/<int:user_id>/today", methods=["GET"])
@jwt_required()
def api_get_by_user_id_for_today(user_id):
    return jsonify(get_by_user_id_for_today(user_id)), 200

@flex_bp.route("/data/user/<int:user_id>/timespan", methods=["GET"])
@jwt_required()
def api_get_by_user_id_timespan(user_id):
    start = request.args.get("start")
    stop = request.args.get("stop")  # optional

    if not start:
        return jsonify({"error": "Missing required 'start' query parameter"}), 400

    result = get_by_user_id_timespan(user_id, start, stop)
    return jsonify(result), 200


# GET /data/user/42/timespan?start=2025-05-28T08:00:00
# 2. From a start time to a stop time:
# http
# Copy
# Edit
# GET /data/user/42/timespan?start=2025-05-28T08:00:00&stop=2025-05-29T08:00:00
