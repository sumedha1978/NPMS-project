
from flask import Blueprint, request, jsonify
from flask_jwt_extended import get_jwt, jwt_required, get_jwt_identity
from app.models import db, User,Device,DeviceType

device_bp = Blueprint('device_bp', __name__)

@device_bp.route('/devices', methods=['GET'])
@jwt_required()
def get_all_devices():
    devices = Device.query.all()
    return jsonify([
        {
            "id": d.id,
            "mac": d.mac,
            "type": d.type.name,
            "userid": d.userid
        } for d in devices
    ]), 200


@device_bp.route('/add_device', methods=['POST'])
@jwt_required()
def add_device():
    data = request.get_json()
    try:
        new_device = Device(
            mac=data['mac'],
            type=data['type'],
            userid = data.get('userid') or None  # Treat "" as None
        )
        db.session.add(new_device)
        db.session.commit()
        return jsonify({
            "message": "Device added successfully",
            "device": {
                "id": new_device.id,
                "mac": new_device.mac,
                "type": new_device.type.name,
                "userid": new_device.userid
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400
    
@device_bp.route('/devices/<int:device_id>', methods=['GET'])
@jwt_required()
def get_device_by_id(device_id):
    device = Device.query.get(device_id)
    if not device:
        return jsonify({"error": "Device not found"}), 404

    return jsonify({
        "id": device.id,
        "mac": device.mac,
        "type": device.type.name,
        "userid": device.userid
    }), 200

@device_bp.route('/devices/user/<int:user_id>', methods=['GET'])
@jwt_required()
def get_devices_by_userid(user_id):
    devices = Device.query.filter_by(userid=user_id).all()
    if not devices:
        return jsonify({"error": "No Device Assigned To User"}), 404
    return jsonify([
        {
            "id": d.id,
            "mac": d.mac,
            "type": d.type.name,
            "userid": d.userid
        } for d in devices
    ]), 200

@device_bp.route('/edit_device/<int:device_id>', methods=['PUT'])
@jwt_required()
def edit_device(device_id):
    data = request.get_json()
    try:
        device = Device.query.get_or_404(device_id)

        # Update fields if provided
        if 'mac' in data:
            device.mac = data['mac']
        if 'type' in data:
            device.type = DeviceType(data['type'])
        if 'userid' in data:
            device.userid = data['userid'] if data['userid'] else None  # Allow null

        db.session.commit()

        return jsonify({
            "message": "Device updated successfully",
            "device": device.to_dict()
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400
    
@device_bp.route('/devices/user/<string:mac>', methods=['GET'])
@jwt_required()
def get_devices_by_mac(mac):
    devices = Device.query.filter_by(mac=mac).all()
    if not devices:
        return jsonify({"error": "No Such Device"}), 404
    return jsonify([
        {
            "id": d.id,
            "mac": d.mac,
            "type": d.type.name,
            "userid": d.userid
        } for d in devices
    ]), 200

@device_bp.route('/delete_device/<int:device_id>', methods=['DELETE'])
@jwt_required()
def delete_device(device_id):
    try:
        device = Device.query.get(device_id)

        if not device:
            return jsonify({"error": "Device not found"}), 404

        db.session.delete(device)
        db.session.commit()

        return jsonify({"message": "Device deleted successfully"}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500
