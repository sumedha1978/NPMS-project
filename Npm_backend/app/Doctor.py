from flask import Blueprint, request, jsonify
from flask_jwt_extended import get_jwt, jwt_required, get_jwt_identity
from app.models import db, User, Patient , Doctor
from datetime import date

doctor_bp = Blueprint('doctor_bp', __name__)

def create_doctor(data):
    if not data.get('user_id'):
        return {'error': 'user_id is required'}, 400

    if Doctor.query.filter_by(user_id=data['user_id']).first():
        return {'error': 'Doctor already exists for this user_id'}, 400
    
    print("Creating doctor for user_id:", data.get('user_id'))

    doctor = Doctor(
        user_id = data['user_id'],
        specialization = data.get('specialization')
    )

    try:
        db.session.add(doctor)
        db.session.commit()
        return doctor, 201
    except Exception as e:
        db.session.rollback()
        return {'error': str(e)}, 500


def update_doctor(doctor_id, data):
    doctor = Doctor.query.get(doctor_id)
    if not doctor:
        return {'error': 'Doctor not found'}, 404

    if 'specialization' in data: doctor.specialization = data.get('specialization')
    # if 'blood_group' in data: doctor.blood_group = data.get('blood_group')
    # if 'address' in data: doctor.address = data.get('address')
    # if 'emergency_contact_name' in data: doctor.emergency_contact_name = data.get('emergency_contact_name')
    # if 'emergency_contact_number' in data: doctor.emergency_contact_number = data.get('emergency_contact_number')
    # if 'relation_to_doctor' in data: doctor.relation_to_doctor = data.get('relation_to_doctor')
    # # if 'health_insurance_number' in data: doctor.health_insurance_number = data.get('health_insurance_number')
    # if 'date_of_birth' in data: doctor.date_of_birth = data.get('date_of_birth')
    # # if 'medical_history' in data: doctor.medical_history = data.get('medical_history')
    # if 'height' in data: doctor.height = data.get('height')
    # if 'weight' in data: doctor.weight = data.get('weight')
    # if 'doctor_id' in data: doctor.doctor_id = data.get('doctor_id')

    try:
        db.session.commit()
        return doctor, 200
    except Exception as e:
        db.session.rollback()
        return {'error': str(e)}, 500

# #  Add doctor
# @doctor_bp.route('/adddoctor', methods=['POST'])
# def add_doctor():
#     data = request.json
#     try:
#         result, status = create_doctor(data)
#         if isinstance(result, dict) and 'error' in result:
#             return jsonify(result), status
#         return jsonify(result.to_dict()), status
#     except Exception as e:
#         return jsonify({'error': str(e)}), 400


#  Edit doctor by ID
@doctor_bp.route('/editdoctor/<int:doctor_id>', methods=['PUT'])
@jwt_required()
def edit_doctor(doctor_id):
    data = request.json
    try:
        result, status = update_doctor(doctor_id, data)
        if isinstance(result, dict) and 'error' in result:
            return jsonify(result), status
        return jsonify(result.to_dict()), status
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# 🔍 Get doctor by ID
@doctor_bp.route('/getbyid/<int:doctor_id>', methods=['GET'])
@jwt_required()
def get_doctor_by_id(doctor_id):
    doctor = Doctor.query.get(doctor_id)
    if not doctor:
        return jsonify({'error': 'doctor not found'}), 404
    return jsonify(doctor.to_dict())

# 🔍 Get doctor by User ID
@doctor_bp.route('/getbyuserid/<int:user_id>', methods=['GET'])
@jwt_required()
def get_doctor_by_user_id(user_id):
    doctor = Doctor.query.filter_by(user_id=user_id).first()
    if not doctor:
        return jsonify({'error': 'doctor not found for this user'}), 404
    return jsonify(doctor.to_dict())


def calculate_age(born):
    today = date.today()
    return today.year - born.year - ((today.month, today.day) < (born.month, born.day))


@doctor_bp.route('/getdoctors', methods=['GET'])
@jwt_required()
def get_doctors():
    results = db.session.query(
        User.id.label('user_id'),
        User.name,
        User.name,
        User.mobile_number,
        User.email,
        Doctor.id.label('doctor_id'),
        Doctor.specialization,
        # doctor.blood_group,
        # doctor.date_of_birth
    ).join(Doctor, User.id == Doctor.user_id).all()

    doctors_list = []
    for r in results:
       
        doctors_list.append({
            "Doctor_userid": r.user_id,
            "doctor_id": r.doctor_id,
            "name": r.name,
            "mobile_number": r.mobile_number,
            "email": r.email,
            "specialization": r.specialization,
            # "blood_group": r.blood_group,
            # "age": age
        })

    return jsonify(doctors_list), 200

@doctor_bp.route('/doctors_details_by_id/<int:user_id>', methods=['GET'])
@jwt_required()
def doctors_details_by_id(user_id):
    result = db.session.query(
        User.id.label('user_id'),
        User.name,
        User.mobile_number,
        User.email,
        User.role,
        Doctor.id.label('doctor_id'),
        Doctor.specialization,
        
    ).join(Doctor, User.id == Doctor.user_id).filter(Doctor.user_id == user_id).first()

    if not result:
        return jsonify({"message": "doctor not found"}), 404

    doctor_data = {
        "user_id": result.user_id,
        "doctor_id": result.doctor_id,
        "name": result.name,
        "mobile_number": result.mobile_number,
        "email": result.email,
        "role": result.role.name if hasattr(result.role, 'name') else result.role,
        "specialization": result.specialization,
        
    }

    return jsonify(doctor_data), 200
