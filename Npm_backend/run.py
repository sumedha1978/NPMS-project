import os
import logging
from app import create_app
from app.mqtt2 import start_mqtt_service
from app.ModelInference import launch_user_processor
import threading
from app.UserThreadManager import user_thread_manager
from app.auth import auth_bp
from app.user_managment import user_bp
from app.device_managment import device_bp
from app.Patient import patient_bp
from app.Data_Flex import flex_bp
from app.Doctor import doctor_bp
from app.Alerts import alert_bp
from app.ConsultationHistory import consultation_bp
import time
import atexit

# ✅ Set up logging
if not os.path.exists('logs'):
    os.makedirs('logs')

logging.basicConfig(
    filename='logs/app.log',
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S'
)
logger = logging.getLogger(__name__)

# Global dictionary to keep track of active threads
active_threads = {}

def wrapped_user_processor(user_id):
    user_id = str(user_id)
    stop_event = user_thread_manager.get_or_create_stop_event(user_id)
    logging.info(f"🧵 Starting processor thread for {user_id}")
    with app.app_context():
        try:
            while not stop_event.is_set():
                try:
                    launch_user_processor(user_id)
                    logging.debug(f"🔄 Processor cycle completed for {user_id}")
                except Exception as e:
                    logging.error(f"⚠️ Processing error for {user_id}: {str(e)}")
                    if not stop_event.is_set():
                        time.sleep(1)  # Prevent tight error loops

        except Exception as e:
            logging.error(f"💥 Critical failure for {user_id}: {str(e)}")
        
        finally:
            logging.info(f"🧹 Starting cleanup for {user_id}")
            try:
        
                
                # Manager cleanup
                user_thread_manager.cleanup_user_resources(user_id)
                
                logging.info(f"✅ Successfully cleaned up {user_id}")
            except Exception as e:
                logging.error(f"❌ Cleanup failed for {user_id}: {str(e)}")



def monitor_and_adjust_threads():
    while True:
        try:
            current_users = user_thread_manager.get_active_users()
            logger.info(f"🔍 Current active users: {current_users}")

             # Clean up zombie threads first
            for user_id in list(active_threads.keys()):
                if not active_threads[user_id].is_alive():
                    del active_threads[user_id]
                    logging.info(f"🧟 Cleared zombie thread for {user_id}")
            
            # Start threads for new users
            for user_id in current_users:
                if user_id not in active_threads or not active_threads[user_id].is_alive():
                    thread = threading.Thread(
                        target=wrapped_user_processor,
                        args=(user_id,),
                        daemon=False
                    )
                    thread.start()
                    active_threads[user_id] = thread
                    logger.info(f"🚀 Started processor for user {user_id}")
            
            # Log thread status
            active_count = sum(1 for t in active_threads.values() if t.is_alive())
            logger.info(f"📊 Thread status: {active_count} active threads, {len(active_threads)} total tracked")
            
            time.sleep(10)  # Check every 10 seconds
        except Exception as e:
            logger.error(f"⚠️ Error in thread monitor: {str(e)}")
            time.sleep(10)

def start_background_workers():
    logger.info("🚀 Launching background processors...")
    
    # Start the thread monitor
    threading.Thread(
        target=monitor_and_adjust_threads,
        daemon=True
    ).start()
    
    logger.info("🧵 Background processor monitor launched")

# 🔥 Register shutdown hook
atexit.register(lambda: print("🔥 Python process exiting"))

@atexit.register
def cleanup_on_exit():
    for user_id, thread in list(active_threads.items()):
        logging.info(f"🛑 Shutting down thread for {user_id}")
        set_stop_event(user_id)
        thread.join(timeout=2)  # Wait 2 seconds for clean shutdown
        if thread.is_alive():
            logging.warning(f"⚠️ Thread for {user_id} didn't shutdown cleanly")

app = create_app()
start_background_workers()

# Register Blueprints
app.register_blueprint(auth_bp, url_prefix='/auth')
app.register_blueprint(user_bp, url_prefix='/user_managment')
app.register_blueprint(device_bp, url_prefix='/device_managment')
app.register_blueprint(patient_bp, url_prefix='/patients')
app.register_blueprint(doctor_bp, url_prefix='/doctor')
app.register_blueprint(flex_bp, url_prefix='/flex')
app.register_blueprint(alert_bp, url_prefix='/alert')
app.register_blueprint(consultation_bp, url_prefix='/remark')

@app.route('/')
def index():
    return "Flask with MQTT is running."

if __name__ == '__main__':
    logger.info("✅ Starting Flask server with MQTT service...")
    start_mqtt_service(app)
    app.run(debug=True, host='0.0.0.0', port=5000, use_reloader=False)