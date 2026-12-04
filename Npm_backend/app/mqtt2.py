import paho.mqtt.client as mqtt
from dotenv import load_dotenv
from app.SharedState import queues_by_user
from app.Patient import get_doctorid_by_user_id

import json
import time
import os
from flask import current_app
from app.UserThreadManager import user_thread_manager
from app.utils.en_de import decrypt_text


import logging
logger = logging.getLogger(__name__)

load_dotenv()    #Loding .env File 


mqtt_app = None  # global to hold the Flask app instance



# ****************************************************************************************************************************************************************************************
#  MQTT Connection
# *************************************************************************************************************************************************************************************
MQTT_TOPIC = 'npm/patient/#'
# MQTT_BROKER = "13.232.74.70"
MQTT_BROKER =os.getenv("MQTT_BROKER_HOST")
MQTT_PORT = int(os.getenv("MQTT_BROKER_PORT", 1883))
MQTT_USERNAME = os.getenv("MQTT_USERNAME")
MQTT_PASSWORD = os.getenv("MQTT_PASSWORD")



mqtt_client =   mqtt.Client(protocol=mqtt.MQTTv5)

def on_connect(client, userdata, flags, reason_code, properties):
    print(f"[MQTT v5]In  on_connect Connected with reason code: {reason_code}")
    
    client.subscribe(MQTT_TOPIC, qos=2)

def on_disconnect(client, userdata, reason_code, properties=None, *args):
    print(f"[MQTT v5] Disconnected with reason code: {reason_code}")
    if reason_code != 0:
        while True:
            try:
                client.reconnect()
                print("[MQTT v5] Reconnected.")
                break
            except Exception as e:
                print(f"[MQTT v5] Reconnect failed: {e}")
                time.sleep(5)



#  def on_message(client, userdata, msg):
#     app = userdata['app']  # extract the Flask app from the userdata
#     with app.app_context():  # activate app context for this thread
   
#         try:  
#             topic_parts = msg.topic.split('/')  
#             if topic_parts[0] == "npm" and topic_parts[1] == "patient"  and len(topic_parts) == 5:
#                 #Extracting User and device from topic
#                     user_id = topic_parts[3]

#                     current_users = user_thread_manager.get_active_users()
                  
                      
#                     if user_id and user_id not in current_users:
#                         user_thread_manager.add_user(user_id)

#                     deviceType = topic_parts[2]
#                     device_mac=  topic_parts[4]
#                     doctor_id = get_doctorid_by_user_id(user_id)
                
#                     payload = msg.payload.decode()
#                     batch= json.loads(payload)
#                     # print(f"[MQTT] Received: {payload}")

#                     # Adding User and Device details to batch
#                     batch['user_id'] = user_id
#                     batch['device_type'] = deviceType
#                     batch['device_mac'] = device_mac
#                     batch['doctor_id'] = doctor_id

                  
                      
#                     if user_id and user_id not in current_users:
#                         user_thread_manager.add_user(user_id)



#                     queues_by_user[user_id].put(batch)

#                     print(f"🔄[MQTT] Batch for userid {user_id}")
           
                        


                    
#         except Exception as e:
#             print(f"[ERROR] MQTT message parse failed: {e}")


def on_message(client, userdata, msg):
    app = userdata['app']  # extract the Flask app from the userdata

    with app.app_context():  # activate app context for this thread
        try:
            topic_parts = msg.topic.split('/')

            if topic_parts[0] == "npm" and topic_parts[1] == "patient" and len(topic_parts) == 5:

                # Extract user
                user_id = topic_parts[3]

                current_users = user_thread_manager.get_active_users()

                if user_id and user_id not in current_users:
                    user_thread_manager.add_user(user_id)

                deviceType = topic_parts[2]
                device_mac = topic_parts[4]
                doctor_id = get_doctorid_by_user_id(user_id)

                # -----------------------------
                # ✅ Decrypt Payload (ONLY ADDITION)
                # -----------------------------
                encrypted_payload = msg.payload.decode()

                decrypted_payload = decrypt_text(encrypted_payload)

                if not decrypted_payload:
                    print("[MQTT] ❌ Decryption failed")
                    return

                # Convert decrypted JSON string to dict
                batch = json.loads(decrypted_payload)

                # -----------------------------
                # Keep rest EXACTLY same
                # -----------------------------

                batch['user_id'] = user_id
                batch['device_type'] = deviceType
                batch['device_mac'] = device_mac
                batch['doctor_id'] = doctor_id

                if user_id and user_id not in current_users:
                    user_thread_manager.add_user(user_id)

                queues_by_user[user_id].put(batch)

                print(f"🔄[MQTT] Decrypted batch for userid {user_id}")

        except Exception as e:
            print(f"[ERROR] MQTT message parse failed: {e}")




def publish(topic, message):
    mqtt_client.publish(topic, message,qos=2)


def start_mqtt_service(app):
    global mqtt_app
    mqtt_app = app  # save the app reference
    mqtt_client.user_data_set({'app': app})
    mqtt_client.username_pw_set(MQTT_USERNAME, MQTT_PASSWORD)
    mqtt_client.on_connect = on_connect
    mqtt_client.on_message = on_message
    mqtt_client.on_disconnect = on_disconnect

    print(f"[MQTT] In start_mqtt_service 🔄 Connecting to {MQTT_BROKER}:{MQTT_PORT}")
    
    mqtt_client.connect(MQTT_BROKER, MQTT_PORT, keepalive=60)

    # Start MQTT loop in the background
    mqtt_client.loop_start()

