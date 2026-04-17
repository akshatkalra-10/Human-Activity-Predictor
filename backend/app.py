from flask import Flask, render_template, request, jsonify
# TinyML System Backend Server
import os
import requests
import threading
from dotenv import load_dotenv
from model import predict_activity, predict_from_text

# Load environment variables
load_dotenv(override=True)
THINGSBOARD_HOST = os.getenv("THINGSBOARD_HOST", "https://thingsboard.cloud")
THINGSBOARD_ACCESS_TOKEN = os.getenv("THINGSBOARD_ACCESS_TOKEN")

app = Flask(__name__)
UPLOAD_FOLDER = "uploads"
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

import time
prediction_counter = 0

# Helper function to send telemetry to ThingsBoard asynchronously
def send_telemetry_to_thingsboard(prediction_id, activity_name):
    global prediction_counter
    prediction_counter += 1
    
    if not THINGSBOARD_ACCESS_TOKEN:
        print("ThingsBoard Token not found. Skipping telemetry sync.")
        return

    # Typical ThingsBoard telemetry URL: http(s)://host/api/v1/$ACCESS_TOKEN/telemetry
    url = f"{THINGSBOARD_HOST.rstrip('/')}/api/v1/{THINGSBOARD_ACCESS_TOKEN}/telemetry"
    
    payload = {
        "activity_id": prediction_id,
        "activity_name": activity_name,
        "prediction_count": prediction_counter,
        "timestamp_ms": int(time.time() * 1000)
    }
    
    try:
        response = requests.post(url, json=payload, timeout=5)
        if response.status_code == 200:
            print(f"✅ Telemetry sent to ThingsBoard successfully: {payload}")
        else:
            print(f"⚠️ Failed to send telemetry. HTTP Status: {response.status_code}, Response: {response.text}")
    except Exception as e:
        print(f"❌ Error sending telemetry to ThingsBoard: {str(e)}")

# Wrapper to run telemetry in a background thread
def sync_telemetry_async(prediction_id, activity_name):
    thread = threading.Thread(target=send_telemetry_to_thingsboard, args=(prediction_id, activity_name))
    thread.daemon = True
    thread.start()

# Enable CORS for React frontend
@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
    response.headers.add('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    return response

ACTIVITY_MAP = {
    1: {"id": 1, "name": "Walking", "icon": "🚶", "description": "Regular walking on flat surface"},
    2: {"id": 2, "name": "Walking Upstairs", "icon": "🏃", "description": "Ascending staircase movement"},
    3: {"id": 3, "name": "Walking Downstairs", "icon": "⬇️", "description": "Descending staircase movement"},
    4: {"id": 4, "name": "Sitting", "icon": "🪑", "description": "Seated stationary position"},
    5: {"id": 5, "name": "Standing", "icon": "🧍", "description": "Upright stationary position"},
    6: {"id": 6, "name": "Lying", "icon": "🛏️", "description": "Horizontal resting position"},
}

@app.route("/", methods=["GET", "POST"])
def index():
    result = None
    error = None

    if request.method == "POST":
        sensor_text = request.form.get("sensor_text", "").strip()
        file = request.files.get("file")

        try:
            if sensor_text:
                prediction = int(predict_from_text(sensor_text))
                activity_info = ACTIVITY_MAP.get(prediction, {"name": "Unknown"})
                result = activity_info["name"]
                sync_telemetry_async(prediction, result)
            elif file and file.filename:
                filepath = os.path.join(app.config["UPLOAD_FOLDER"], file.filename)
                file.save(filepath)
                prediction = int(predict_activity(filepath))
                activity_info = ACTIVITY_MAP.get(prediction, {"name": "Unknown"})
                result = activity_info["name"]
                sync_telemetry_async(prediction, result)
            else:
                error = "Please enter sensor data or upload a file."
        except Exception as e:
            error = f"Prediction error: {str(e)}"

    return render_template("index.html", result=result, error=error)

@app.route("/api/predict", methods=["POST", "OPTIONS"])
def api_predict():
    """JSON API endpoint for the React frontend."""
    if request.method == "OPTIONS":
        return "", 204

    try:
        data = request.get_json()
        sensor_text = data.get("sensor_text", "").strip()

        if not sensor_text:
            return jsonify({"error": "No sensor data provided"}), 400

        prediction = int(predict_from_text(sensor_text))
        activity = ACTIVITY_MAP.get(prediction, {"id": 0, "name": "Unknown", "icon": "❓", "description": "Unknown activity"})

        # Fire and forget telemetry request
        sync_telemetry_async(prediction, activity["name"])

        return jsonify({
            "success": True,
            "prediction": prediction,
            "activity": activity,
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/sample")
def api_sample():
    """Return sample sensor data as JSON."""
    data_dir = os.path.join(os.path.dirname(__file__), "data")
    filepath = os.path.join(data_dir, "X_test.txt")
    try:
        samples = []
        with open(filepath, "r") as f:
            for i, line in enumerate(f):
                if i >= 10:
                    break
                samples.append(line.strip())
        return jsonify({"samples": samples})
    except Exception:
        return jsonify({"error": "Sample data not available"}), 404

@app.route("/sample")
def sample():
    """Return the first line of X_test.txt as sample input."""
    data_dir = os.path.join(os.path.dirname(__file__), "data")
    filepath = os.path.join(data_dir, "X_test.txt")
    try:
        with open(filepath, "r") as f:
            first_line = f.readline().strip()
        return first_line, 200, {"Content-Type": "text/plain"}
    except Exception:
        return "Sample data not available", 404

if __name__ == "__main__":
    app.run(debug=True)