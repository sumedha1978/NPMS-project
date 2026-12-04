import paho.mqtt.client as mqtt
import json
import os
from dotenv import load_dotenv

load_dotenv()

_mqtt_client = None

def get_mqtt_client():
    global _mqtt_client
    if _mqtt_client is None:
        _mqtt_client = mqtt.Client(protocol=mqtt.MQTTv5)
        _mqtt_client.username_pw_set(
            os.getenv("MQTT_USERNAME"),
            os.getenv("MQTT_PASSWORD")
        )
    return _mqtt_client

def publish(topic, message):
    client = get_mqtt_client()
    client.publish(topic, message, qos=2)