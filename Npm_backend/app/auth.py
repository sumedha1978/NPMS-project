from flask import Blueprint, request, jsonify
from app import db
from app.models import User
from flask_jwt_extended import create_access_token, get_jwt, jwt_required
from datetime import timedelta
from app.utils.aes_utils import decrypt_text, encrypt_text
from sqlalchemy import or_ 
from app.UserThreadManager import user_thread_manager
from app.SharedState import queues_by_user
import traceback
import logging
import time


auth_bp = Blueprint('auth', __name__)

# Register User
@auth_bp.route('/register', methods=['POST'])
def register():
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
        db.session.commit()
        return jsonify({'message': 'User created successfully'}), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500




# Login User 
@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    try:
           # Ensure identifier and password are provided
        username = data.get('username')  # can be email or mobile number
        password = data.get('password')

        if not username or not password:
            return jsonify({'message': 'username and password are required'}), 400
        
        decrypted_password = decrypt_text(password)
        decrypted_username = decrypt_text(username)
        # decrypted_username = username
  
        # Use or_ for SQLAlchemy OR condition
        
        user = User.query.filter(
            or_(User.email == decrypted_username, User.mobile_number == decrypted_username)
        ).first()
      
        if user :
            # Decrypt stored password
            decrypted_stored_password = decrypt_text(user.password)
            if decrypted_stored_password == decrypted_password:
                access_token = create_access_token(
                    identity=str(user.id),
                    additional_claims={"role": user.role.value},
                    expires_delta=timedelta(hours=100)
                )
            return jsonify({'access_token': access_token}), 200
        return jsonify({'message': 'Invalid credentials'}), 401
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    


# Protected route example
@auth_bp.route('/protected', methods=['GET'])
@jwt_required()
def protected():
    claims = get_jwt()
    return jsonify({'message': 'Protected route', 'role': claims.get('role')}), 200


@auth_bp.route('/logout', methods=['GET'])
@jwt_required()
def logout():
    user_id = request.args.get('user_id')
    if not user_id:
        return jsonify({'error': 'User ID is required'}), 400

    user_id = str(user_id)
    logging.info(f"🚪 [Logout] Starting logout process for user {user_id}")

    try:
        # Step 1: Signal the processing thread to stop
        if not user_thread_manager.set_stop_event(user_id):
            logging.warning(f"⚠️ No stop event found for user {user_id}")

        # Step 2: Unblock the processor if waiting on queue
        if user_id in queues_by_user:
        
                queues_by_user[user_id].put(None, timeout=2)
                logging.info(f"📭 Sent queue termination signal to {user_id}")
            

        # Step 3: Wait for graceful shutdown (with timeout)
        start_time = time.time()
        while user_id in user_thread_manager.get_active_users() and time.time() - start_time < 5:
            time.sleep(0.1)

        # Step 4: Force cleanup if needed
        if user_id in user_thread_manager.get_active_users():
            logging.warning(f"⏱️ Force cleaning up {user_id} after timeout")
            user_thread_manager.cleanup_user_resources(user_id)

        return jsonify({
            'status': 'success',
            'message': f'User {user_id} logged out',
            'cleanup_time': f"{time.time() - start_time:.2f}s"
        }), 200

    except Exception as e:
        logging.error(f"❌ Logout failed for {user_id}: {str(e)}")
        return jsonify({'error': f'Logout failed: {str(e)}'}), 500