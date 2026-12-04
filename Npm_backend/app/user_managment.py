from flask import Blueprint, request, jsonify
from flask_jwt_extended import  jwt_required 
from app.models import db, User
from app.Patient import create_patient,update_patient
from app.Doctor import create_doctor,update_doctor

user_bp = Blueprint('user_bp', __name__)

@user_bp.route('/user/add', methods=['POST'])
@jwt_required()
def add_user():
    data = request.json
    try:
        user = User(
            name=data['name'],
            mobile_number=data['mobile_number'],
            email=data['email'],
            password=data['password'],
            role=data['role']
        )
        db.session.add(user)
      

        db.session.flush()

        data['user_id'] = user.id

        print("Inserted user ID:", user.id)

        if data['role'].lower() == 'patient':
            result, status = create_patient(data)
            print("Patient creation result:", result, "Status:", status)
            if status != 201:
                db.session.rollback()
                return jsonify(result), status

        elif data['role'].lower() == 'doctor':
            result, status = create_doctor(data)
            print("Doctor creation result:", result, "Status:", status)
            if status != 201:
                db.session.rollback()
                return jsonify(result), status

        db.session.commit()
        return jsonify({'message': 'User created successfully'}), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@user_bp.route('/getuserbyid', methods=['GET'])
def get_by_id():
    try:
        user_id = request.args.get('id')
        if not user_id:
            return jsonify({'error': 'User ID is required'}), 400

        user = User.query.get(user_id)
        if user:
            return jsonify({
                'name': user.name,
                'email': user.email,
                'mobile_number': user.mobile_number,
                'role': user.role.value
            }), 200
        else:
            return jsonify({'message': 'User not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@user_bp.route('/user/name/<string:name>', methods=['GET'])
@jwt_required()
def get_by_name(name):
    try:
        users = User.query.filter_by(name=name).all()
        return jsonify([user.email for user in users]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@user_bp.route('/user/mobile/<string:mobile_number>', methods=['GET'])
@jwt_required()
def get_by_mobile(mobile_number):
    try:
        user = User.query.filter_by(mobile_number=mobile_number).first()
        return jsonify(user.email if user else {}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@user_bp.route('/user/email/<string:email>', methods=['GET'])
@jwt_required()
def get_by_email(email):
    try:
        user = User.query.filter_by(email=email).first()
        return jsonify(user.name if user else {}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@user_bp.route('/users', methods=['GET'])
@jwt_required()
def get_all():
    try:
        users = User.query.all()
        return jsonify([{
            'id': user.id,
            'name': user.name,
            'email': user.email,
            'mobile_number':user.mobile_number,
            'role':  user.role.value.upper()
        } for user in users]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@user_bp.route('/user/role/<string:role>', methods=['GET'])
@jwt_required()
def get_by_role(role):
    try:
        users = User.query.filter_by(role=role).all()
        return jsonify([{
            'id': user.id,
            'name': user.name,
            'email': user.email,
            'mobile_number':user.mobile_number,
            'role':  user.role.value
        } for user in users]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    

@user_bp.route('/edituser/<int:user_id>', methods=['PUT'])
@jwt_required()
def edit_user(user_id):
    data = request.json
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404

        # Update basic user fields
        user.name = data.get('name', user.name)
        user.mobile_number = data.get('mobile_number', user.mobile_number)
        user.email = data.get('email', user.email)
        # user.password = data.get('password', user.password)

        # Only update role if provided and changed
        if 'role' in data and data['role'].lower()!= user.role.value:
            user.role = data['role'].lower()

        db.session.commit()

        # # Update patient details if role is patient
        # if user.role.value == 'patient':
        #     data['user_id'] = user.id
        #     result, status = update_patient(data)
        #     if status != 200:
        #         return jsonify(result), status

        return jsonify({'message': 'User updated successfully'}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
@user_bp.route('/deleteuser/<int:user_id>', methods=['DELETE'])
@jwt_required()
def delete_user(user_id):
    try:
        user = User.query.get(user_id)

        if not user:
            return jsonify({'error': 'User not found'}), 404

        # 🔥 DELETE PATIENT FIRST
        if user.patient_profile:
            db.session.delete(user.patient_profile)

        # 🔥 DELETE DOCTOR PROFILE IF EXISTS
        if user.doctor_profile:
            db.session.delete(user.doctor_profile)

        # 🔥 NOW DELETE USER
        db.session.delete(user)
        db.session.commit()

        return jsonify({'message': 'User deleted successfully'}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

