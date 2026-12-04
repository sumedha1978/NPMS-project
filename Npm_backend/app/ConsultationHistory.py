from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db , ConsultationHistory
from datetime import datetime,timezone
from sqlalchemy.exc import IntegrityError
from sqlalchemy import func

consultation_bp = Blueprint('consultation_bp', __name__)


@consultation_bp.route('/add', methods=['POST'])
@jwt_required()
def add_consultation():
    data = request.get_json()
    try:
        consultation = ConsultationHistory(
            patient_id=data['patient_id'],
            doctor_id=data['doctor_id'],
            consultation_date=datetime.now(timezone.utc),
            medication=data.get('medication'),
            doctors_remark=data.get('doctors_remark')
        )
        db.session.add(consultation)
        db.session.commit()
        return jsonify({'message': 'Consultation history added successfully'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
    

@consultation_bp.route('/update/<int:id>', methods=['PUT'])
@jwt_required()
def update_consultation(id):
    data = request.get_json()
    try:
        consultation = ConsultationHistory.query.get_or_404(id)
        
        consultation.patient_id = data.get('patient_id', consultation.patient_id)
        consultation.doctor_id = data.get('doctor_id', consultation.doctor_id)
        consultation.medication = data.get('medication', consultation.medication)
        consultation.doctors_remark = data.get('doctors_remark', consultation.doctors_remark)
        consultation.consultation_date = data.get('consultation_date', consultation.consultation_date)

        db.session.commit()
        return jsonify({'message': 'Consultation history updated successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
    
@consultation_bp.route('/delete/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_consultation(id):
 
    try:
        consultation = ConsultationHistory.query.get_or_404(id)
        
       
        db.session.delete(consultation)
        db.session.commit()
        return jsonify({'message': 'Consultation history deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
    

@consultation_bp.route('/patient/<int:patient_id>', methods=['GET'])
@jwt_required()
def get_consultations_by_patient(patient_id):
    try:
        consultations = ConsultationHistory.query \
            .filter_by(patient_id=patient_id) \
            .order_by(ConsultationHistory.consultation_date.desc()) \
            .all()
        result = []
        for c in consultations:
            result.append({
                'id': c.id,
                'patient_id': c.patient_id,
                'doctor_id': c.doctor_id,
                'consultation_date': c.consultation_date.strftime('%d %B %Y, %I:%M %p'),
                'medication': c.medication,
                'doctors_remark': c.doctors_remark
            })
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500