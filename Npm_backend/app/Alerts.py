from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, Alerts
from datetime import datetime
from sqlalchemy.exc import IntegrityError
from sqlalchemy import func
from zoneinfo import ZoneInfo

alert_bp = Blueprint('alert_bp', __name__)

# ------------------ Helper: Add new alert ------------------
def add_alert(user_id, doctor_id, severity, alertcode, description, alerttitle):
    # Generate a unique alert ID
    alert_id = f"{datetime.now(ZoneInfo('Asia/Kolkata')).strftime('%d-%m-%Y_%H-%M-%S-%f')}"

    alert = Alerts(
        id=alert_id,
        user_id=user_id,
        doctor_id=doctor_id,
        severity=severity,
        alertcode=alertcode,
        alerttitle=alerttitle,
        description=description
    )

    try:
        db.session.add(alert)
        db.session.commit()
        return alert
    except IntegrityError:
        db.session.rollback()
        print(f"[WARN] IntegrityError: Duplicate alert ID {alert_id} — skipping insert")
        return None


# ------------------ Mark alert as read ------------------
@alert_bp.route('/read/user/<string:alert_id>', methods=['PUT'])
@jwt_required()
def mark_read_user(alert_id):
    if mark_alert_read_by_user(alert_id):
        return jsonify({"message": "Marked as read by user"}), 200
    return jsonify({"error": "Alert not found"}), 404

@alert_bp.route('/read/doctor/<string:alert_id>', methods=['PUT'])
@jwt_required()
def mark_read_doctor(alert_id):
    if mark_alert_read_by_doctor(alert_id):
        return jsonify({"message": "Marked as read by doctor"}), 200
    return jsonify({"error": "Alert not found"}), 404

@alert_bp.route('/read/admin/<string:alert_id>', methods=['PUT'])
@jwt_required()
def mark_read_admin(alert_id):
    if mark_alert_read_by_admin(alert_id):
        return jsonify({"message": "Marked as read by admin"}), 200
    return jsonify({"error": "Alert not found"}), 404


# ------------------ Get Alerts by User ------------------
@alert_bp.route('/user/unread/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user_unread_alerts(user_id):
    alerts = get_unread_alerts_by_user(user_id)
    return jsonify([alert_to_dict(a) for a in alerts]), 200

@alert_bp.route('/user/read/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user_read_alerts(user_id):
    alerts = get_read_alerts_by_user(user_id)
    return jsonify([alert_to_dict(a) for a in alerts]), 200

@alert_bp.route('/user/unread/count/<int:user_id>', methods=['GET'])
@jwt_required()
def count_user_unread_alerts(user_id):
    count = count_unread_alerts_by_user(user_id)
    return jsonify({"unread_count": count}), 200

@alert_bp.route('/user/alerts/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user_alerts_by_date(user_id):
    # Get date from query param: ?date=dd-mm-yyyy
    date_str = request.args.get('date')
    
    # Use today's date if not provided
    if not date_str:
        date_str = datetime.now().strftime('%d-%m-%Y')

    # Query alerts where ID starts with the date string
    alerts = Alerts.query.filter(
        Alerts.user_id == user_id,
        Alerts.id.like(f"{date_str}%")
    ).all()

    if not alerts:
        return jsonify({
            'user_id': user_id,
            'date': date_str,
            'message': 'No alerts found for the given date.'
        }), 404

    # Prepare response
    response = []
    for alert in alerts:
        response.append({
            'alert_id': alert.id,
            'severity': alert.severity,
            'alertcode': alert.alertcode,
            'alerttitle': alert.alerttitle,
            'description': alert.description,
            'read_flag_user': alert.read_flag_user,
            'read_falg_doctor':alert.read_flag_doctor
        })

    return jsonify({
        'user_id': user_id,
        'date': date_str,
        'alerts': response
    })


@alert_bp.route('/doctorAll/<int:doctor_userid>', methods=['GET'])
@jwt_required()
def get_doctor_id_alerts_by_date(doctor_userid):
    # Get date from query param: ?date=dd-mm-yyyy
    date_str = request.args.get('date')
    
    # Use today's date if not provided
    if not date_str:
        date_str = datetime.now().strftime('%d-%m-%Y')

    # Query alerts where ID starts with the date string
    alerts = Alerts.query.filter(
        Alerts.doctor_id == doctor_userid,
        Alerts.id.like(f"{date_str}%")
    ).all()

    if not alerts:
        return jsonify({
            'doctor_id': doctor_userid,
            'date': date_str,
            'message': 'No alerts found for the given date.'
        }), 404

    # Prepare response
    response = []
    for alert in alerts:
        response.append({
            'alert_id': alert.id,
            'severity': alert.severity,
            'alertcode': alert.alertcode,
            'alerttitle': alert.alerttitle,
            'description': alert.description,
            'read_flag_user': alert.read_flag_user,
            'read_falg_doctor':alert.read_flag_doctor,
            'alert_user':alert.user_id,
            'alert_username':alert.user.name if alert.user else None,
        })

    return jsonify({
        'user_id': doctor_userid,
        'date': date_str,
        'alerts': response
    })



# ------------------ Get Alerts by Doctor ------------------
@alert_bp.route('/doctor/unread/<int:doctor_id>', methods=['GET'])
@jwt_required()
def get_doctor_unread_alerts(doctor_id):
    alerts = get_unread_alerts_by_doctor(doctor_id)
    return jsonify([alert_to_dict(a) for a in alerts]), 200

@alert_bp.route('/doctor/read/<int:doctor_id>', methods=['GET'])
@jwt_required()
def get_doctor_read_alerts(doctor_id):
    alerts = get_read_alerts_by_doctor(doctor_id)
    return jsonify([alert_to_dict(a) for a in alerts]), 200

@alert_bp.route('/doctor/unread/count/<int:doctor_id>', methods=['GET'])
@jwt_required()
def count_doctor_unread_alerts(doctor_id):
    count = count_unread_alerts_by_doctor(doctor_id)
    return jsonify({"unread_count": count}), 200



@alert_bp.route('/doctor/unreadbydoctoranduserid', methods=['GET'])
@jwt_required()
def get_unread_alerts_by_doctor_and_userid_post():
    doctor_id = request.args.get("doctor_id", type=int)
    user_id = request.args.get("user_id", type=int)

    if not doctor_id or not user_id:
        return jsonify({"error": "Missing doctor_id or user_id"}), 400

    alerts = get_unread_alerts_by_doctor_and_userid(doctor_id, user_id)
    return jsonify([alert_to_dict(a) for a in alerts]), 200




@alert_bp.route('/doctor/readbydoctoranduserid', methods=['GET'])
@jwt_required()
def get_read_alerts_by_doctor_and_userid():

    data = request.get_json()
    doctor_id = data.get("doctor_id")
    user_id = data.get("user_id")

    if not doctor_id or not user_id:
        return jsonify({"error": "Missing doctor_id or user_id"}), 400
    
    alerts = get_read_alerts_by_doctor_and_userid(doctor_id,user_id)
    return jsonify([alert_to_dict(a) for a in alerts]), 200


# ------------------ Get Alerts for Admin ------------------
@alert_bp.route('/admin/unread', methods=['GET'])
@jwt_required()
def get_admin_unread_alerts():
    alerts = get_unread_alerts_by_admin()
    return jsonify([alert_to_dict(a) for a in alerts]), 200

@alert_bp.route('/admin/read', methods=['GET'])
@jwt_required()
def get_admin_read_alerts():
    alerts = get_read_alerts_by_admin()
    return jsonify([alert_to_dict(a) for a in alerts]), 200

@alert_bp.route('/admin/unread/count', methods=['GET'])
@jwt_required()
def count_admin_unread_alerts():
    count = count_unread_alerts_by_admin()
    return jsonify({"unread_count": count}), 200


# ------------------ Utility Functions ------------------
def mark_alert_read_by_user(alert_id):
    alert = Alerts.query.get(alert_id)
    if alert:
        alert.read_flag_user = True
        db.session.commit()
        return True
    return False

def mark_alert_read_by_doctor(alert_id):
    alert = Alerts.query.get(alert_id)
    if alert:
        alert.read_flag_doctor = True
        db.session.commit()
        return True
    return False

def mark_alert_read_by_admin(alert_id):
    alert = Alerts.query.get(alert_id)
    if alert:
        alert.read_flag_admin = True
        db.session.commit()
        return True
    return False


def get_read_alerts_by_user(user_id):
    return Alerts.query.filter_by(user_id=user_id, read_flag_user=True).all()

def get_unread_alerts_by_user(user_id):
    return Alerts.query.filter_by(user_id=user_id, read_flag_user=False).all()

def count_unread_alerts_by_user(user_id):
    return Alerts.query.filter_by(user_id=user_id, read_flag_user=False).count()

def get_read_alerts_by_doctor(doctor_id):
    return Alerts.query.filter_by(doctor_id=doctor_id, read_flag_doctor=True).all()

def get_unread_alerts_by_doctor(doctor_id):
    return Alerts.query.filter_by(doctor_id=doctor_id, read_flag_doctor=False).all()

def get_unread_alerts_by_doctor_and_userid(doctor_id, userid):
    return Alerts.query.filter_by(
        doctor_id=doctor_id,
        user_id=userid,
        read_flag_doctor=False
    ).all()

def get_read_alerts_by_doctor_and_userid(doctor_id, userid):
    return Alerts.query.filter_by(
        doctor_id=doctor_id,
        user_id=userid,
        read_flag_doctor=True
    ).all()

def count_unread_alerts_by_doctor(doctor_id):
    return Alerts.query.filter_by(doctor_id=doctor_id, read_flag_doctor=False).count()

def get_read_alerts_by_admin():
    return Alerts.query.filter_by(read_flag_admin=True).all()

def get_unread_alerts_by_admin():
    return Alerts.query.filter_by(read_flag_admin=False).all()

def count_unread_alerts_by_admin():
    return Alerts.query.filter_by(read_flag_admin=False).count()


# =========================================
# Alert count
# =========================================
@alert_bp.route('/admin/alertbarchar/count', methods=['GET'])
@jwt_required()
def get_alert_counts_by_severity():
    # Group by user_id and severity, and count alerts
    results = db.session.query(
        Alerts.user_id,
        Alerts.severity,
        func.count(Alerts.id).label('count')
    ).group_by(Alerts.user_id, Alerts.severity).all()

    # Convert to a dictionary grouped by user_id
    response = {}
    for user_id, severity, count in results:
        if user_id not in response:
            response[user_id] = []
        response[user_id].append({
            'severity': severity,
            'count': count
        })

    return jsonify(response)


@alert_bp.route('/user/severity-count/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user_alert_counts_by_severity(user_id):
    results = db.session.query(
        Alerts.severity,
        func.count(Alerts.id).label('count')
    ).filter_by(user_id=user_id).group_by(Alerts.severity).all()

    # Format the response as a list of severity counts
    response = [
        {'severity': severity, 'count': count}
        for severity, count in results
    ]

    return jsonify({
        'user_id': user_id,
        'data': response
    })

@alert_bp.route('/user/severity-count-for-today/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user_alert_counts_by_severity_today(user_id):
    # Get today's date in the alert_id string format
    today_str = datetime.now().strftime('%d-%m-%Y')

    # Filter alert_ids that start with today's date
    results = db.session.query(
        Alerts.severity,
        func.count(Alerts.id).label('count')
    ).filter(
        Alerts.user_id == user_id,
        Alerts.id.like(f"{today_str}%")
    ).group_by(Alerts.severity).all()

    # If no data found
    if not results:
        return jsonify({
            'user_id': user_id,
            'date': today_str,
            'message': 'No record found'
        }), 404
    # Format the response
    response = [
        {'severity': severity, 'count': count}
        for severity, count in results
    ]

    return jsonify({
        'user_id': user_id,
        'date': today_str,
        'data': response
    })

@alert_bp.route('/user/severity-count-by-date/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user_alert_counts_by_severity_date(user_id):
    # Get date from query param: ?date=14-06-2025
    date_str = request.args.get('date')
    
    if not date_str:
        return jsonify({'error': 'Missing required query parameter: date (format dd-mm-yyyy)'}), 400

    # Query alert counts for that date
    results = db.session.query(
        Alerts.severity,
        func.count(Alerts.id).label('count')
    ).filter(
        Alerts.user_id == user_id,
        Alerts.id.like(f"{date_str}%")
    ).group_by(Alerts.severity).all()

    # If no data found
    if not results:
        return jsonify({
            'user_id': user_id,
            'date': date_str,
            'message': 'No record found'
        }), 404

    # Format result
    response = [
        {'severity': severity, 'count': count}
        for severity, count in results
    ]

    return jsonify({
        'user_id': user_id,
        'date': date_str,
        'data': response
    })

@alert_bp.route('/user/latest-alert/<int:user_id>', methods=['GET'])
@jwt_required()
def get_latest_alert(user_id):
    latest_alert = Alerts.query.filter_by(user_id=user_id)\
                               .order_by(Alerts.id.desc())\
                               .first()

    if not latest_alert:
        return jsonify({'message': 'No alerts found for this user.'}), 404

    return jsonify({
        'id': latest_alert.id,
        'user_id': latest_alert.user_id,
        'doctor_id': latest_alert.doctor_id,
        'severity': latest_alert.severity,
        'alertcode': latest_alert.alertcode,
        'alerttitle': latest_alert.alerttitle,
        'description': latest_alert.description,
        'read_flag_user': latest_alert.read_flag_user,
        'read_flag_doctor': latest_alert.read_flag_doctor,
    }), 200




# ------------------ Serializer ------------------
def alert_to_dict(alert):
    return {
        "id": alert.id,
        "user_id": alert.user_id,
        "doctor_id": alert.doctor_id,
        "severity": alert.severity,
        "alertcode": alert.alertcode,
        "alerttitle": alert.alerttitle,
        "description": alert.description,
        "read_flag_user": alert.read_flag_user,
        "read_flag_doctor": alert.read_flag_doctor,
        "read_flag_admin": alert.read_flag_admin
    }
