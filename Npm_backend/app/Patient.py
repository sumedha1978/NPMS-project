from flask import Blueprint, request, jsonify
from flask_jwt_extended import get_jwt, jwt_required, get_jwt_identity
from app.models import db, User, Patient, Doctor
from datetime import date
from datetime import datetime
patient_bp = Blueprint('patient_bp', __name__)

def create_patient(data):
    if not data.get('user_id'):
        return {'error': 'user_id is required'}, 400

    if Patient.query.filter_by(user_id=data['user_id']).first():
        return {'error': 'Patient already exists for this user_id'}, 400
    
    print("Creating patient for user_id:", data.get('user_id'))

    patient = Patient(
        user_id = data['user_id'],
        gender = data.get('gender'),
        blood_group = data.get('blood_group'),
        address = data.get('address'),
        emergency_contact_name = data.get('emergency_contact_name'),
        emergency_contact_number = data.get('emergency_contact_number'),
        relation_to_patient = data.get('relation_to_patient'),
        # health_insurance_number = data.get('health_insurance_number'),
        date_of_birth = data.get('date_of_birth'),
        # medical_history = data.get('medical_history'),
        height = data.get('height'),
        weight= data.get('weight'),
        doctor_id = data.get('doctor_id')
    )

    try:
        db.session.add(patient)
        db.session.commit()
        return patient, 201
    except Exception as e:
        db.session.rollback()
        return {'error': str(e)}, 500


# def update_patient(patient_id, data):
    patient = Patient.query.get(patient_id)
    if not patient:
        return {'error': 'Patient not found'}, 404

    if 'gender' in data: patient.gender = data.get('gender')
    if 'blood_group' in data: patient.blood_group = data.get('blood_group')
    if 'address' in data: patient.address = data.get('address')
    if 'emergency_contact_name' in data: patient.emergency_contact_name = data.get('emergency_contact_name')
    if 'emergency_contact_number' in data: patient.emergency_contact_number = data.get('emergency_contact_number')
    if 'relation_to_patient' in data: patient.relation_to_patient = data.get('relation_to_patient')
    # if 'health_insurance_number' in data: patient.health_insurance_number = data.get('health_insurance_number')
    if 'date_of_birth' in data: patient.date_of_birth = data.get('date_of_birth')
    # if 'medical_history' in data: patient.medical_history = data.get('medical_history')
    if 'height' in data: patient.height = data.get('height')
    if 'weight' in data: patient.weight = data.get('weight')
    if 'doctor_id' in data: patient.doctor_id = data.get('doctor_id')

    try:
        db.session.commit()
        return patient, 200
    except Exception as e:
        db.session.rollback()
        return {'error': str(e)}, 500

def resolve_doctor_user_id(value):
    if value in (None, "", "null", "undefined"):
        return None

    try:
        value = int(value)
    except Exception:
        return None

    # Case 1: value already doctor.user_id
    doctor = Doctor.query.filter_by(user_id=value).first()
    if doctor:
        return doctor.user_id

    # Case 2: frontend accidentally sent doctor.id
    doctor = Doctor.query.filter_by(id=value).first()
    if doctor:
        return doctor.user_id

    return None
def update_patient(patient_id, data):
    patient = Patient.query.get(patient_id)
    if not patient:
        return {'error': 'Patient not found'}, 404

    if 'gender' in data:
        patient.gender = data.get('gender')

    if 'blood_group' in data:
        patient.blood_group = data.get('blood_group')

    if 'address' in data:
        patient.address = data.get('address')

    if 'emergency_contact_name' in data:
        patient.emergency_contact_name = data.get('emergency_contact_name')

    if 'emergency_contact_number' in data:
        patient.emergency_contact_number = data.get('emergency_contact_number') or None

    if 'relation_to_patient' in data:
        patient.relation_to_patient = data.get('relation_to_patient')

    # ✅ DATE FIX
    if 'date_of_birth' in data:
        dob = data.get('date_of_birth')
        patient.date_of_birth = (
            datetime.strptime(dob, "%Y-%m-%d").date()
            if dob else None
        )

    # ✅ INT SAFETY
    if 'height' in data:
        patient.height = int(data['height']) if data['height'] else None

    if 'weight' in data:
        patient.weight = int(data['weight']) if data['weight'] else None

    # if 'doctor_id' in data:
    #     patient.doctor_id = resolve_doctor_user_id(data.get('doctor_id'))
    # 🔥 SMART DOCTOR HANDLING (THIS MUST EXIST)
    # if 'doctor_id' in data:
    #     resolved = resolve_doctor_user_id(data.get('doctor_id'))
    #     print("🧠 RAW doctor_id:", data.get('doctor_id'))
    #     print("🧠 RESOLVED doctor_user_id:", resolved)
    #     patient.doctor_id = resolved

    if 'doctor_id' in data:
        patient.doctor_id = None
        db.session.flush()   # <-- THIS IS CRITICAL

    # 🔥 Step 2: set resolved value
        resolved = resolve_doctor_user_id(data.get('doctor_id'))
        patient.doctor_id = resolved
        print("🧠 RAW doctor_id:", data.get('doctor_id'))
        print("🧠 RESOLVED doctor_user_id:", resolved)
    try:
        db.session.commit()
        return patient, 200
    except Exception as e:
        db.session.rollback()
        print("🔥 UPDATE PATIENT ERROR:", e)  # <-- ADD THIS
        return {'error': str(e)}, 500
   
def get_doctorid_by_user_id(user_id):
    patient = Patient.query.filter_by(user_id=user_id).first()
    if not patient:
        return None
    return patient.doctor_id

# ✅ Add Patient
@patient_bp.route('/addpatient', methods=['POST'])
@jwt_required()
def add_patient():
    data = request.json
    try:
        result, status = create_patient(data)
        if isinstance(result, dict) and 'error' in result:
            return jsonify(result), status
        return jsonify(result.to_dict()), status
    except Exception as e:
        return jsonify({'error': str(e)}), 400


# ✏️ Edit Patient by ID
@patient_bp.route('/editpatient/<int:patient_id>', methods=['PUT'])
@jwt_required()
def edit_patient(patient_id):
    data = request.json
    try:
        result, status = update_patient(patient_id, data)
        if isinstance(result, dict) and 'error' in result:
            return jsonify(result), status
        return jsonify(result.to_dict()), status
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# 🔍 Get Patient by ID
@patient_bp.route('/getbyid/<int:patient_id>', methods=['GET'])
@jwt_required()
def get_patient_by_id(patient_id):
    patient = Patient.query.get(patient_id)
    if not patient:
        return jsonify({'error': 'Patient not found'}), 404
    return jsonify(patient.to_dict())

# 🔍 Get Patient by User ID
@patient_bp.route('/getbyuserid/<int:user_id>', methods=['GET'])
@jwt_required()
def get_patient_by_user_id(user_id):
    patient = Patient.query.filter_by(user_id=user_id).first()
    if not patient:
        return jsonify({'error': 'Patient not found for this user'}), 404
    return jsonify(patient.to_dict())


def calculate_age(born):
    today = date.today()
    return today.year - born.year - ((today.month, today.day) < (born.month, born.day))


@patient_bp.route('/getpatients', methods=['GET'])
@jwt_required()
def get_patients():
    results = db.session.query(
        User.id,
        User.name,
        User.mobile_number,
        User.email,
        Patient.gender,
        Patient.blood_group,
        Patient.date_of_birth
    ).join(Patient, User.id == Patient.user_id).all()

    patients_list = []
    for r in results:
        age = calculate_age(r.date_of_birth) if r.date_of_birth else None
        patients_list.append({
            "id": r.id,
            "name": r.name,
            "mobile_number": r.mobile_number,
            "email": r.email,
            "gender": r.gender,
            "blood_group": r.blood_group,
            "age": age
        })

    return jsonify(patients_list), 200

@patient_bp.route('/patients_by_doctor/<int:doctor_user_id>', methods=['GET'])
@jwt_required()
def get_patients_by_doctor(doctor_user_id):
    results = db.session.query(
        User.id,
        User.name,
        User.mobile_number,
        User.email,
        Patient.gender,
        Patient.blood_group,
        Patient.date_of_birth
    ).join(Patient, Patient.user_id == User.id
    ).filter(Patient.doctor_id == doctor_user_id).all()

    if not results:
        return jsonify({"message": "No patients found for this doctor"}), 404

    patients_list = []
    for row in results:
        age = calculate_age(row.date_of_birth) if row.date_of_birth else None
        patients_list.append({
            "id": row.id,  # because it's User.id
            "name": row.name,
            "mobile_number": row.mobile_number,
            "email": row.email,
            "gender": row.gender,
            "blood_group": row.blood_group,
            "age": age,
            "date_of_birth": row.date_of_birth.isoformat() if row.date_of_birth else None
        })

    return jsonify(patients_list), 200


@patient_bp.route('/patients_details_by_id/<int:user_id>', methods=['GET'])
@jwt_required()
def patients_details_by_id(user_id):
    result = db.session.query(
        User.id.label('user_id'),
        User.name,
        User.mobile_number,
        User.email,
        User.role,
        Patient.id.label('patient_id'),
        Patient.gender,
        Patient.blood_group,
        Patient.address,
        Patient.emergency_contact_name,
        Patient.emergency_contact_number,
        Patient.relation_to_patient,
        Patient.date_of_birth,
        Patient.height,
        Patient.weight,
        Patient.doctor_id
    ).join(Patient, User.id == Patient.user_id).filter(Patient.user_id == user_id).first()

    if not result:
        return jsonify({"message": "Patient not found"}), 404

    patient_data = {
        "user_id": result.user_id,
        "patient_id": result.patient_id,
        "name": result.name,
        "mobile_number": result.mobile_number,
        "email": result.email,
        "role": result.role.name if hasattr(result.role, 'name') else result.role,
        "gender": result.gender,
        "blood_group": result.blood_group,
        "address": result.address,
        "emergency_contact_name": result.emergency_contact_name,
        "emergency_contact_number": result.emergency_contact_number,
        "relation_to_patient": result.relation_to_patient,
        "date_of_birth": result.date_of_birth.isoformat() if result.date_of_birth else None,
        "height": result.height,
        "weight": result.weight,
        "doctor_id": result.doctor_id
    }

    return jsonify(patient_data), 200
