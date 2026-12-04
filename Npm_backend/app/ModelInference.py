from app.SharedState import queues_by_user
from app import db
# from app.models import Data_Accelerometer, Data_Flex
from app.models import Data_Accelerometer, Data_Flex, Data_Roll
   # ← add Data_Roll to your models
import json
from collections import defaultdict
from datetime import datetime, timedelta

from app.Alerts import add_alert
from time import sleep
from app.mqtt2 import publish


import numpy as np
import pandas as pd
from tensorflow.keras.models import load_model
from sklearn.preprocessing import LabelEncoder


# ==================================================
# Variables for Model
# ==================================================
SEQ_LENGTH       = 30
DATA_BUFFER_SIZE = 129


# ==================================================
# Load Models 
# ==================================================
model     = load_model("flex_lstm_model.h5")       # flex (patch)
model_acc = load_model("acc_lstm_model.h5")        # accelerometer pitch (specs)
# model_roll = load_model("roll_lstm_model.h5")    # ← replaced by roll_label_posture() rule


# ==================================================
# Label Encoders
# ==================================================

# Flex
classes_flex = np.load("flex_label_classes.npy", allow_pickle=True)
label_encoder_flex = LabelEncoder()
label_encoder_flex.classes_ = classes_flex

# Accelerometer (Pitch)
classes_acc = np.load("acc_label_classes.npy", allow_pickle=True)
label_encoder_acc = LabelEncoder()
label_encoder_acc.classes_ = classes_acc

# Roll  ← NEW
classes_roll = np.load("roll_label_classes.npy", allow_pickle=True)
label_encoder_roll = LabelEncoder()
label_encoder_roll.classes_ = classes_roll


# ==================================================
# Roll posture rule (replaces the biased LSTM for roll)
# --------------------------------------------------
# The roll LSTM was trained on imbalanced random data and leaned toward the
# severe classes (e.g. -38 -> NLS instead of NLMO). Roll posture is simply a
# threshold on the angle, so we classify directly from the agreed band table.
# Float-safe and perfectly symmetric left/right.
# ==================================================
ROLL_OFFSET = 0.0   # sensor zero-bias. If physical -38 streams ~-48, set to -10.0
                    # corrected = raw - ROLL_OFFSET, then classified.

def roll_label_posture(angle):
    angle = float(angle) - ROLL_OFFSET
    if -5 <= angle <= 5:
        return "NM"
    elif -25 <= angle < -5:
        return "NLM"
    elif -45 <= angle < -25:
        return "NLMO"
    elif angle <= -46:
        return "NLS"
    elif 5 < angle <= 25:
        return "NRM"
    elif 25 < angle <= 45:
        return "NRMO"
    elif angle >= 46:
        return "NRS"
    if -46 < angle < -45:
        return "NLMO"
    if 45 < angle < 46:
        return "NRMO"
    return "NM"


# ==================================================
# Data Buffers  (per user)
# ==================================================
data_buffer_acc  = defaultdict(list)
data_buffer_flex = defaultdict(list)
data_buffer_roll = defaultdict(list)    # ← NEW


# ==================================================
# Save to Database
# ==================================================

def save_flex(entries, user_id=None, device_mac=None):
    for entry in entries:
        data = Data_Flex(
            timestamp=datetime.fromisoformat(entry["timestamp"]),
            angle=entry["angle"],
            label=entry["predicted_label"],
            user_id=user_id,
            device_mac=device_mac
        )
        db.session.add(data)
    db.session.commit()


def save_accelerometer(entries, user_id=None, device_mac=None):
    for entry in entries:
        data = Data_Accelerometer(
            timestamp=datetime.fromisoformat(entry["timestamp"]),
            x=entry.get("x"),
            y=entry.get("y"),
            z=entry.get("z"),
            roll=entry.get("roll"),
            pitch=entry.get("pitch"),
            label=entry["predicted_label"],
            user_id=user_id,
            device_mac=device_mac
        )
        db.session.add(data)
    db.session.commit()


def save_roll(entries, user_id=None, device_mac=None):       # ← NEW
    for entry in entries:
        data = Data_Roll(
            timestamp=datetime.fromisoformat(entry["timestamp"]),
            roll=entry.get("Roll"),
            label=entry["predicted_label"],
            user_id=user_id,
            device_mac=device_mac
        )
        db.session.add(data)
    db.session.commit()


# ==================================================
# Alert Config
# ==================================================

ALERT_CONFIG = {
    # Existing pitch/flex labels
    "NN-Neutral":   (60, 3),
    "NM-Neutral":   (60, 3),
    "NU-Mild":      (60, 3),
    "NU-Moderate":  (60, 2),
    "NU-Severe":    (60, 1),
    "ND-Mild":      (60, 3),
    "ND-Moderate":  (60, 2),
    "ND-Severe":    (60, 1),

    # ← NEW: Roll labels
    "NM":           (60, 3),    # Neutral — low priority
    "NLM":          (60, 3),    # Left Mild
    "NLMO":         (60, 2),    # Left Moderate
    "NLS":          (60, 1),    # Left Severe
    "NRM":          (60, 3),    # Right Mild
    "NRMO":         (60, 2),    # Right Moderate
    "NRS":          (60, 1),    # Right Severe
}

ALERT_MESSAGES = {
    # Existing
    "ND-Severe":    "Please raise your head to relieve neck strain.",
    "ND-Moderate":  "Try adjusting your posture to reduce stress.",
    "ND-Mild":      "A small adjustment can help prevent fatigue.",
    "NN-Neutral":   "Gently reposition to stay active and avoid strain.",
    "NM-Neutral":   "Gently reposition to stay active and avoid strain.",
    "NU-Mild":      "Lower your head to avoid extended neck tension.",
    "NU-Moderate":  "Return to a neutral position to protect your spine.",
    "NU-Severe":    "Please lower your head to a safer posture immediately.",

    # ← NEW: Roll messages
    "NM":           "Gently reposition to stay active and avoid strain.",
    "NLM":          "A slight leftward tilt detected. Try to center your head.",
    "NLMO":         "Moderate left tilt. Bring your head back to neutral.",
    "NLS":          "Severe left tilt detected! Please straighten your neck immediately.",
    "NRM":          "A slight rightward tilt detected. Try to center your head.",
    "NRMO":         "Moderate right tilt. Bring your head back to neutral.",
    "NRS":          "Severe right tilt detected! Please straighten your neck immediately.",
}

ALERT_TITLE = {
    # Existing
    "ND-Severe":    "Severe Forward Head Tilt detected!",
    "ND-Moderate":  "Moderate Forward Head Tilt noticed.",
    "ND-Mild":      "Mild Forward Head Tilt observed.",
    "NN-Neutral":   "Minimal movement detected.",
    "NM-Neutral":   "Minimal movement detected.",
    "NU-Mild":      "Mild Upward Head Tilt detected.",
    "NU-Moderate":  "Moderate Upward Head Tilt noticed.",
    "NU-Severe":    "Severe Upward Head Tilt detected!",

    # ← NEW: Roll titles
    "NM":           "Neutral Position.",
    "NLM":          "Mild Left Head Tilt detected.",
    "NLMO":         "Moderate Left Head Tilt noticed.",
    "NLS":          "Severe Left Head Tilt detected!",
    "NRM":          "Mild Right Head Tilt detected.",
    "NRMO":         "Moderate Right Head Tilt noticed.",
    "NRS":          "Severe Right Head Tilt detected!",
}

label_status_by_user = defaultdict(lambda: defaultdict(lambda: {
    "last_label":       None,
    "label_start_time": None,
    "last_alert_time":  None
}))


# ==================================================
# Main Processing Loop
# ==================================================

def start_processing_for_user(user_id):
    queue = queues_by_user[user_id]
    while True:
        batch = queue.get()
        if batch is None:
            print(f"🛑 [Processing] Stop signal received for user {user_id}")
            break

        if user_id != batch.get('user_id'):
            continue

        batch_number = batch.get('batch_number')
        data         = batch.get('data', [])
        deviceType   = batch['device_type']
        device_mac   = batch['device_mac']
        doctor_id    = batch['doctor_id']

        # ── SPECS device: Pitch + Roll ─────────────────────────────────
        if deviceType == "specs":
            df = pd.DataFrame(data)
            df['timestamp'] = pd.to_datetime(df['timestamp'])
            df = df.sort_values('timestamp')

            # ---- Pitch processing (unchanged) ----
            if 'Pitch' in df.columns:
                buffer = data_buffer_acc[user_id]
                buffer.extend(df[['timestamp', 'Pitch']].values.tolist())

                if len(buffer) > DATA_BUFFER_SIZE:
                    buffer[:] = buffer[-DATA_BUFFER_SIZE:]
                    total_sequences = len(buffer) - SEQ_LENGTH + 1

                    if total_sequences > 0:
                        sequences, timestamps, pitch_values = [], [], []
                        for i in range(total_sequences):
                            window = buffer[i:i + SEQ_LENGTH]
                            sequences.append([p for _, p in window])
                            timestamps.append(window[-1][0])
                            pitch_values.append(window[-1][1])

                        X = np.array(sequences).reshape(-1, SEQ_LENGTH, 1)
                        y_pred = model_acc.predict(X, verbose=0)
                        predicted_labels = label_encoder_acc.inverse_transform(np.argmax(y_pred, axis=1))

                        results = []
                        for ts, pitch, label in zip(timestamps, pitch_values, predicted_labels):
                            ts = pd.to_datetime(ts)
                            check_and_trigger_alert(user_id, ts, label, doctor_id, "pitch")
                            results.append({
                                "timestamp":       ts.isoformat(),
                                "Pitch":           round(pitch, 2),
                                "predicted_label": str(label)
                            })

                        publish(f"npm/live/specs/{user_id}", json.dumps(results))
                        save_accelerometer(results, user_id, device_mac)
                        print(f"\n[Specs Pitch] ✅ Processed batch for user {user_id}")
                    else:
                        print(f"\n[Specs Pitch] ⚠️ Not enough data for user {user_id}")
                else:
                    print(f"\n[Specs Pitch] ℹ️ Buffer too small ({len(buffer)}) for user {user_id}")

            # ---- Roll processing ← NEW ----
            if 'Roll' in df.columns:
                buffer_roll = data_buffer_roll[user_id]
                buffer_roll.extend(df[['timestamp', 'Roll']].values.tolist())

                if len(buffer_roll) > DATA_BUFFER_SIZE:
                    buffer_roll[:] = buffer_roll[-DATA_BUFFER_SIZE:]
                    total_sequences = len(buffer_roll) - SEQ_LENGTH + 1

                    if total_sequences > 0:
                        sequences, timestamps, roll_values = [], [], []
                        for i in range(total_sequences):
                            window = buffer_roll[i:i + SEQ_LENGTH]
                            sequences.append([r for _, r in window])
                            timestamps.append(window[-1][0])
                            roll_values.append(window[-1][1])

                        # Classify each window by its latest roll angle using the
                        # band rule (not the biased LSTM). roll_values[i] holds the
                        # last reading of window i.
                        predicted_labels = [roll_label_posture(r) for r in roll_values]

                        # DEBUG: prove the new rule is live and reveal the raw value.
                        # If you see this line, the patched code IS running. The raw
                        # number tells us whether the sensor is offset.
                        if roll_values:
                            _lv = roll_values[-1]
                            print(f"[ROLL v2 RULE] raw Roll={_lv} (offset={ROLL_OFFSET}) "
                                  f"-> {roll_label_posture(_lv)}")

                        results = []
                        for ts, roll, label in zip(timestamps, roll_values, predicted_labels):
                            ts = pd.to_datetime(ts)
                            check_and_trigger_alert(user_id, ts, label, doctor_id, "roll")
                            results.append({
                                "timestamp":       ts.isoformat(),
                                "Roll":            round(roll, 2),
                                "predicted_label": str(label)
                            })

                        publish(f"npm/live/specs/roll/{user_id}", json.dumps(results))
                        save_roll(results, user_id, device_mac)
                        print(f"\n[Specs Roll] ✅ Processed batch for user {user_id}")
                    else:
                        print(f"\n[Specs Roll] ⚠️ Not enough data for user {user_id}")
                else:
                    print(f"\n[Specs Roll] ℹ️ Buffer too small ({len(buffer_roll)}) for user {user_id}")

        # ── PATCH device: Flex (unchanged) ────────────────────────────
        elif deviceType == "patch":
            df = pd.DataFrame(data)
            df['timestamp'] = pd.to_datetime(df['timestamp'])
            df = df.sort_values('timestamp')

            buffer = data_buffer_flex[user_id]
            buffer.extend(df[['timestamp', 'angle']].values.tolist())

            if len(buffer) > DATA_BUFFER_SIZE:
                buffer[:] = buffer[-DATA_BUFFER_SIZE:]
                total_sequences = len(buffer) - SEQ_LENGTH + 1

                if total_sequences > 0:
                    sequences, timestamps, angle_values = [], [], []
                    for i in range(total_sequences):
                        window = buffer[i:i + SEQ_LENGTH]
                        sequences.append([p for _, p in window])
                        timestamps.append(window[-1][0])
                        angle_values.append(window[-1][1])

                    X = np.array(sequences).reshape(-1, SEQ_LENGTH, 1)
                    y_pred = model.predict(X, verbose=0)
                    predicted_labels = label_encoder_flex.inverse_transform(np.argmax(y_pred, axis=1))

                    results = []
                    for ts, angle, label in zip(timestamps, angle_values, predicted_labels):
                        ts = pd.to_datetime(ts)
                        check_and_trigger_alert(user_id, ts, label, doctor_id, "flex")
                        results.append({
                            "timestamp":       ts.isoformat(),
                            "angle":           round(angle, 2),
                            "predicted_label": str(label)
                        })

                    publish(f"npm/live/patch/{user_id}", json.dumps(results))
                    save_flex(results, user_id, device_mac)
                    print(f"\n[Patch] ✅ Processed batch for user {user_id}")
                else:
                    print(f"\n[Patch] ⚠️ Not enough data for user {user_id}")
            else:
                print(f"\n[Patch] ℹ️ Buffer too small ({len(buffer)}) for user {user_id}")

        else:
            print(f"\n[Processing] ❓ Unknown device type: {deviceType}")


# ==================================================
# Alert Logic (unchanged)
# ==================================================

# def check_and_trigger_alert(user_id, ts, current_label, doctor_id, sensor_type):
    alert  = None
    config = ALERT_CONFIG.get(current_label)
    if not config:
        return

    threshold, alert_code = config
    label_info       = label_status_by_user[user_id][sensor_type]
    last_label       = label_info["last_label"]
    label_start_time = label_info["label_start_time"]
    last_alert_time  = label_info["last_alert_time"]

    if current_label == last_label:
        time_held = (ts - label_start_time).total_seconds()
        if time_held >= threshold:
            if not last_alert_time or (ts - last_alert_time).total_seconds() >= threshold:
                alert_msg   = ALERT_MESSAGES.get(current_label, "Posture alert triggered.")
                alert_title = ALERT_TITLE.get(current_label, "Posture Alert")
                alert = add_alert(
                    user_id=user_id,
                    doctor_id=doctor_id,
                    severity=current_label,
                    alertcode=alert_code,
                    description=alert_msg,
                    alerttitle=alert_title
                )

            if alert:
                payload = {
                    "alertid":     alert.id,
                    "alert_code":  alert.alertcode,
                    "alert_label": alert.severity,
                    "message":     alert.description,
                    "alert_title": alert_title,
                    "timestamp":   ts.isoformat()
                }
                publish(f"npm/alert/{user_id}", json.dumps(payload))
                print(f"🚨 ALERT [Code {alert_code}]: '{current_label}' held {int(time_held)}s "
                      f"(threshold {threshold}s) for user {user_id}")
                label_info["last_alert_time"] = ts
    else:
        label_info["last_label"]       = current_label
        label_info["label_start_time"] = ts
        label_info["last_alert_time"]  = None
def check_and_trigger_alert(user_id, ts, current_label, doctor_id, sensor_type):
    config = ALERT_CONFIG.get(current_label)
    if not config:
        return

    threshold, alert_code = config
    label_info       = label_status_by_user[user_id][sensor_type]
    last_label       = label_info["last_label"]
    label_start_time = label_info["label_start_time"]
    last_alert_time  = label_info["last_alert_time"]

    # Always resolve message/title upfront — no scope issues
    alert_msg   = ALERT_MESSAGES.get(current_label, "Posture alert triggered.")
    alert_title = ALERT_TITLE.get(current_label, "Posture Alert")

    if current_label == last_label:
        time_held = (ts - label_start_time).total_seconds()

        if time_held >= threshold:
            cooldown_passed = (
                not last_alert_time or
                (ts - last_alert_time).total_seconds() >= threshold
            )

            if cooldown_passed:
                alert = add_alert(
                    user_id=user_id,
                    doctor_id=doctor_id,
                    severity=current_label,
                    alertcode=alert_code,
                    description=alert_msg,
                    alerttitle=alert_title
                )

                if alert:
                    payload = {
                        "alertid":     alert.id,
                        "alert_code":  alert.alertcode,
                        "alert_label": alert.severity,
                        "message":     alert.description,
                        "alert_title": alert_title,
                        "timestamp":   ts.isoformat()
                    }
                    publish(f"npm/alert/{user_id}", json.dumps(payload))
                    print(f"🚨 ALERT [Code {alert_code}]: '{current_label}' held "
                          f"{int(time_held)}s (threshold {threshold}s) for user {user_id}")
                    label_info["last_alert_time"] = ts
    else:
        label_info["last_label"]       = current_label
        label_info["label_start_time"] = ts
        label_info["last_alert_time"]  = None

# ==================================================
# Thread Entry Point
# ==================================================

def launch_user_processor(user_id):
    print(f"🧠 Starting processor thread for user: {user_id}")
    start_processing_for_user(user_id)
    print(f"📤 Exiting launch_user_processor for {user_id}")