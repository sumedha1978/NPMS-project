from datetime import datetime, timezone
from app import db
import enum

# Enum for device type
class DeviceType(enum.Enum):
    specs = "specs"
    patch = "patch"

# User roles enum
class UserRole(enum.Enum):
    admin = "admin"
    doctor = "doctor"
    patient = "patient"
    trainer = "trainer"

    

# Device model
class Device(db.Model):

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    mac = db.Column(db.String(17), unique=True, nullable=False)
    type = db.Column(db.Enum(DeviceType), nullable=False)
    userid = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)

    accelerometer_data = db.relationship('Data_Accelerometer', backref='device', lazy=True)
    flex_data = db.relationship('Data_Flex', backref='device', lazy=True)

 

    def to_dict(self):
        return {
            "id": self.id,
            "mac": self.mac,
            "type": self.type.name,
            "userid": self.userid
        }

# Data model
class Data_Accelerometer(db.Model):
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    timestamp = db.Column(db.DateTime(timezone=True), nullable=False)
    x = db.Column(db.Float, nullable=True)
    y = db.Column(db.Float, nullable=True)
    z = db.Column(db.Float, nullable=True)
    roll = db.Column(db.Float, nullable=True)
    pitch = db.Column(db.Float, nullable=True)
    label = db.Column(db.String(255), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    device_mac = db.Column(db.String(17), db.ForeignKey('device.mac'), nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "timestamp": self.timestamp.isoformat(),
            "x": self.x,
            "y": self.y,
            "z": self.z,
            "roll": self.roll,
            "pitch": self.pitch,
            "label": self.label,
            "user_id": self.user_id,
            "device_mac": self.device_mac
        }
class Data_Roll(db.Model):
    __tablename__ = 'data_roll'

    id         = db.Column(db.Integer, primary_key=True, autoincrement=True)
    timestamp  = db.Column(db.DateTime(timezone=True), nullable=False)
    roll       = db.Column(db.Float, nullable=True)
    label      = db.Column(db.String(255), nullable=False)
    user_id    = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    device_mac = db.Column(db.String(17), db.ForeignKey('device.mac'), nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "timestamp": self.timestamp.isoformat(),
            "roll": self.roll,
            "label": self.label,
            "user_id": self.user_id,
            "device_mac": self.device_mac
        }
# Data model
class Data_Flex(db.Model):
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    timestamp = db.Column(db.DateTime(timezone=True), nullable=False)
    angle = db.Column(db.Float, nullable=True)
    label = db.Column(db.String(255), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    device_mac = db.Column(db.String(17), db.ForeignKey('device.mac'), nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "timestamp": self.timestamp.isoformat(),
            "angle": self.angle,
            "label": self.label,
            "user_id": self.user_id,
            "device_mac": self.device_mac
        }


# User model
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(255), nullable=False)
    mobile_number = db.Column(db.String(255), unique=True, nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    role = db.Column(db.Enum(UserRole), nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    otp = db.Column(db.String(255), nullable=True)

    doctor_profile = db.relationship('Doctor', uselist=False, back_populates='user')
    patient_profile = db.relationship('Patient', uselist=False, back_populates='user')

    accelerometer_data = db.relationship('Data_Accelerometer', backref='user', lazy=True)
    flex_data = db.relationship('Data_Flex', backref='user', lazy=True)
    user_alerts = db.relationship('Alerts', back_populates='user', cascade='all, delete-orphan')
# In the User model, add:
    roll_data = db.relationship('Data_Roll', backref='user_roll', lazy=True)



# Doctor model
class Doctor(db.Model):
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), unique=True, nullable=False)
    specialization = db.Column(db.String(255), nullable=True)
    license_number = db.Column(db.String(100), unique=True, nullable=True)
    years_of_experience = db.Column(db.Integer, nullable=True)

    user = db.relationship('User', back_populates='doctor_profile')
    consultations_given = db.relationship('ConsultationHistory', backref='doctor', lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "specialization": self.specialization,
            "license_number": self.license_number,
            "years_of_experience": self.years_of_experience
        }
    

# Patient model
class Patient(db.Model):
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), unique=True, nullable=False)
    gender = db.Column(db.String(50), nullable=True)
    blood_group = db.Column(db.String(10), nullable=True)
    address = db.Column(db.String(255), nullable=True)
    emergency_contact_name = db.Column(db.String(255), nullable=True)
    emergency_contact_number = db.Column(db.String(50), nullable=True)
    relation_to_patient = db.Column(db.String(100), nullable=True)
    # health_insurance_number = db.Column(db.String(100), nullable=True)
    date_of_birth = db.Column(db.Date, nullable=True)
    # medical_history = db.Column(db.Text, nullable=True)
    height = db.Column(db.Integer,nullable=True)
    weight = db.Column(db.Integer,nullable=True)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctor.user_id'), nullable=True)


    user = db.relationship('User', back_populates='patient_profile')
    
    consultation_histories = db.relationship('ConsultationHistory', backref='patient', lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "gender": self.gender,
            "blood_group": self.blood_group,
            "address": self.address,
            "emergency_contact_name": self.emergency_contact_name,
            "emergency_contact_number": self.emergency_contact_number,
            "relation_to_patient": self.relation_to_patient,
            # "health_insurance_number": self.health_insurance_number,
            "date_of_birth": self.date_of_birth.isoformat() if self.date_of_birth else None,
            # "medical_history": self.medical_history,
            "height" : self.height,
            "weight":self.weight,
            "doctor_id" : self.doctor_id
        }

# Consultation History model
class ConsultationHistory(db.Model):
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patient.id'), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctor.id'), nullable=False)
    consultation_date = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    medication = db.Column(db.Text, nullable=True)
    doctors_remark = db.Column(db.Text, nullable=True)


#Alert and Warning
class Alerts(db.Model):
     id = db.Column(db.String, primary_key=True)
     user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
     doctor_id = db.Column(db.Integer)
     severity= db.Column(db.String(255), nullable=True)
     alertcode = db.Column(db.Integer,nullable=True)
     alerttitle = db.Column(db.Text, nullable=True)
  
     description = db.Column(db.Text, nullable=True)

     read_flag_user = db.Column(db.Boolean, default=False)
     read_flag_doctor = db.Column(db.Boolean, default=False)
     read_flag_admin = db.Column(db.Boolean, default=False)

     user = db.relationship('User', back_populates='user_alerts')