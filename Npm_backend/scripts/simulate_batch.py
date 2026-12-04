from datetime import datetime, timedelta
from types import SimpleNamespace
import queue

# Copy of ALERT_CONFIG/ALERT_MESSAGES/ALERT_TITLE from app/ModelInference.py
ALERT_CONFIG = {
    "NN-Neutral": (60, 3),
    "NM-Neutral": (60, 3),     
    "NU-Mild": (60, 3),        
    "NU-Moderate": (60, 2),     
    "NU-Severe": (60, 1),       
    "ND-Mild": (60,3),        
    "ND-Moderate": (60, 2),     
    "ND-Severe": (60, 1),        
}

ALERT_MESSAGES = {
    "ND-Severe": "Please raise your head to relieve neck strain.",
    "ND-Moderate": "Try adjusting your posture to reduce stress.",
    "ND-Mild": "A small adjustment can help prevent fatigue.",
    "NN-Neutral": "Gently reposition to stay active and avoid strain.",
    "NM-Neutral": "Gently reposition to stay active and avoid strain.",
    "NU-Mild": "Lower your head to avoid extended neck tension.",
    "NU-Moderate": " Return to a neutral position to protect your spine.",
    "NU-Severe": "Please lower your head to a safer posture immediately."
}

ALERT_TITLE = {
    "ND-Severe": "Severe Forward Head Tilt detected!",
    "ND-Moderate": "Moderate Forward Head Tilt noticed. ",
    "ND-Mild": "Mild Forward Head Tilt observed.",
    "NN-Neutral": "Minimal movement detected. ",
    "NM-Neutral": "Minimal movement detected. ",
    "NU-Mild": "Mild Upward Head Tilt detected. ",
    "NU-Moderate": "Moderate Upward Head Tilt noticed. ",
    "NU-Severe": "Severe Upward Head Tilt detected!"
}

# In-memory status store (mimics ModelInference.label_status_by_user)
label_status_by_user = {}


def get_label_info(user_id):
    if user_id not in label_status_by_user:
        label_status_by_user[user_id] = {"last_label": None, "label_start_time": None, "last_alert_time": None}
    return label_status_by_user[user_id]


def stub_add_alert(user_id, doctor_id, severity, alertcode, description, alerttitle):
    print(f"[STUB add_alert] user={user_id} doctor={doctor_id} severity={severity} code={alertcode}")
    return SimpleNamespace(id=f"sim-{int(datetime.now().timestamp())}", alertcode=alertcode, severity=severity, description=description)


def stub_publish(topic, message):
    print(f"[STUB publish] topic={topic} message={message}")


def check_and_trigger_alert(user_id, ts, current_label, doctor_id):
    config = ALERT_CONFIG.get(current_label)
    print(f"[SIM ALERT CHECK] user={user_id} ts={ts} label={current_label} config_found={bool(config)}")
    if not config:
        print("[SIM ALERT] no config, skipping")
        return

    threshold, alert_code = config
    info = get_label_info(user_id)
    last_label = info["last_label"]
    label_start_time = info["label_start_time"]
    last_alert_time = info["last_alert_time"]

    if current_label == last_label:
        if label_start_time is None:
            info["label_start_time"] = ts
            label_start_time = ts
            print(f"[SIM ALERT] initialized label_start_time={ts}")

        time_held = (ts - label_start_time).total_seconds()
        print(f"[SIM ALERT] held for {time_held}s (threshold {threshold}s)")
        if time_held >= threshold:
            if not last_alert_time or (ts - last_alert_time).total_seconds() >= threshold:
                alert_msg = ALERT_MESSAGES.get(current_label, "Posture alert triggered.")
                alert_title = ALERT_TITLE.get(current_label, "Posture Alert")
                alert = stub_add_alert(user_id, doctor_id, current_label, alert_code, alert_msg, alert_title)
                if alert:
                    payload = {
                        "alertid": alert.id,
                        "alert_code": alert.alertcode,
                        "alert_label": alert.severity,
                        "message": alert.description,
                        "alert_title": alert_title,
                        "timestamp": ts.isoformat()
                    }
                    stub_publish(f"npm/alert/{user_id}", payload)
                    info["last_alert_time"] = ts
    else:
        info["last_label"] = current_label
        info["label_start_time"] = ts
        info["last_alert_time"] = None


def main():
    q = queue.Queue()
    user_id = 'testuser'
    doctor_id = 1

    now = datetime.now()
    t0 = now - timedelta(seconds=70)

    batch = {
        'user_id': user_id,
        'device_type': 'patch',
        'device_mac': 'sim-mac',
        'doctor_id': doctor_id,
        'data': [
            {'timestamp': t0.isoformat(), 'angle': 10, 'predicted_label': 'ND-Severe'},
            {'timestamp': now.isoformat(), 'angle': 10, 'predicted_label': 'ND-Severe'},
        ]
    }

    q.put(batch)
    print(f"[SIM] queued batch for {user_id}")

    queued = q.get()
    for item in queued.get('data', []):
        ts = datetime.fromisoformat(item['timestamp'])
        label = item.get('predicted_label')
        check_and_trigger_alert(user_id, ts, label, doctor_id)

    print(f"[SIM] final label_status: {label_status_by_user[user_id]}")


if __name__ == '__main__':
    main()
