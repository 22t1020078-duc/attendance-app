# app.py
import os
import io
import json
import threading
from typing import Tuple, Optional

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash, check_password_hash

import numpy as np
import face_recognition,cv2
from PIL import Image

# ---------- Config ----------
DATA_DIR = "data"
FACES_DIR = os.path.join(DATA_DIR, "Faces")
USERS_FILE = os.path.join(DATA_DIR, "users.json")
CHECKIN_FILE = os.path.join(DATA_DIR, "checkin_records.json")
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg"}
FACE_MATCH_THRESHOLD = 0.45  # ngưỡng match (có thể điều chỉnh)
# ----------------------------

os.makedirs(FACES_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

app = Flask(__name__)
CORS(app)  # Cho phép request từ Expo / React Native dev server

# In-memory caches (được load từ users.json)
users_lock = threading.Lock()
known_encodings = []  # list of np.ndarray
known_emails = []     # parallel list to encodings
users = {}            # email -> { username, password_hash, image_filename, face_encoding (list) }
checkin_lock = threading.Lock()
checkin_records = {}  # email -> list[{ date, checkin, checkout, total_minutes }]
# ----------------- Utilities -----------------
def save_users_file():
    with users_lock:
        with open(USERS_FILE, "w", encoding="utf-8") as f:
            json.dump(users, f, ensure_ascii=False, indent=2)

def load_users_file():
    global users, known_encodings, known_emails
    if not os.path.exists(USERS_FILE):
        users = {}
        return
    with open(USERS_FILE, "r", encoding="utf-8") as f:
        users = json.load(f)
    # rebuild in-memory encodings
    known_encodings = []
    known_emails = []
    for email, info in users.items():
        enc = info.get("face_encoding")
        if enc:
            known_encodings.append(np.array(enc))
            known_emails.append(email)

def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

def sanitize_email_for_filename(email: str) -> str:
    # giữ ký tự an toàn
    return secure_filename(email.replace("@", "_at_").replace(".", "_dot_"))

def extract_face_encoding_from_image_bytes(image_bytes: bytes) -> Optional[np.ndarray]:
    # Load via PIL then to numpy RGB
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        img_np = np.array(img)
        # face_recognition expects RGB
        locs = face_recognition.face_locations(img_np, model="hog")
        if not locs:
            return None
        encodings = face_recognition.face_encodings(img_np, known_face_locations=locs)
        if not encodings:
            return None
        return encodings[0]
    except Exception as e:
        app.logger.exception("Error extracting face encoding: %s", e)
        return None

def add_user_to_memory_and_store(email: str, username: str, password_hash: str, image_filename: str, encoding: np.ndarray):
    users[email] = {
        "username": username,
        "password_hash": password_hash,
        "image_filename": image_filename,
        # lưu encoding dưới dạng list để JSON serialize
        "face_encoding": encoding.tolist()
    }
    # cập nhật in-memory
    known_encodings.append(encoding)
    known_emails.append(email)
    save_users_file()
# ----------------- Hàm xử lý checkin -----------------
def load_checkin_file():
    global checkin_records
    if os.path.exists(CHECKIN_FILE):
        with open(CHECKIN_FILE, "r", encoding="utf-8") as f:
            checkin_records = json.load(f)
    else:
        checkin_records = {}

def save_checkin_file():
    with checkin_lock:
        with open(CHECKIN_FILE, "w", encoding="utf-8") as f:
            json.dump(checkin_records, f, ensure_ascii=False, indent=2)

# --------------- Endpoints ---------------
@app.route("/signup", methods=["POST"])
def signup():
    """
    Expects multipart/form-data with fields:
    - email, username, password
    - photo (file): jpg/png
    """
    email = (request.form.get("email") or "").strip().lower()
    username = (request.form.get("username") or "").strip()
    password = request.form.get("password") or ""
    photo = request.files.get("photo")

    if not email or not username or not password:
        return jsonify({"success": False, "message": "Vui lòng nhập đầy đủ email, username và password"}), 400

    if photo is None or photo.filename == "":
        return jsonify({"success": False, "message": "Vui lòng gửi ảnh mặt"}), 400

    if not allowed_file(photo.filename):
        return jsonify({"success": False, "message": "Định dạng ảnh không hợp lệ (jpg/png)"}), 400

    with users_lock:
        if email in users:
            return jsonify({"success": False, "message": "Email đã được đăng ký"}), 400

    image_bytes = photo.read()
    encoding = extract_face_encoding_from_image_bytes(image_bytes)
    if encoding is None:
        return jsonify({"success": False, "message": "Không phát hiện khuôn mặt trong ảnh. Vui lòng chụp lại."}), 400


    safe_name = sanitize_email_for_filename(email)
    ext = photo.filename.rsplit(".", 1)[1].lower()
    filename = f"{safe_name}.{ext}"
    filepath = os.path.join(FACES_DIR, filename)
    try:
        with open(filepath, "wb") as f:
            f.write(image_bytes)
    except Exception as e:
        app.logger.exception("Save image error: %s", e)
        return jsonify({"success": False, "message": "Lỗi lưu ảnh"}), 500

    # hash password
    password_hash = generate_password_hash(password)

    try:
        add_user_to_memory_and_store(email, username, password_hash, filename, encoding)
    except Exception as e:
        app.logger.exception("Add user error: %s", e)
        return jsonify({"success": False, "message": "Lỗi khi lưu thông tin người dùng"}), 500

    return jsonify({"success": True, "message": "Đăng ký thành công"}), 201

@app.route("/login", methods=["POST"])
def login():
    """
    Expects JSON: { email, password }
    Returns { success, username } on success
    """
    data = request.get_json(force=True, silent=True)
    if not data:
        return jsonify({"success": False, "message": "Yêu cầu phải là JSON"}), 400
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"success": False, "message": "Vui lòng nhập email và mật khẩu"}), 400

    with users_lock:
        user = users.get(email)
        if not user:
            return jsonify({"success": False, "message": "Email hoặc mật khẩu không đúng"}), 400

        if not check_password_hash(user.get("password_hash", ""), password):
            return jsonify({"success": False, "message": "Email hoặc mật khẩu không đúng"}), 400

        # Thành công: trả username
        return jsonify({"success": True, "username": user.get("username")}), 200

@app.route("/faces/<path:filename>", methods=["GET"])
def serve_face_image(filename):
    return send_from_directory(FACES_DIR, filename)

@app.route("/me", methods=["GET"])
def me():
    
    email = request.args.get("email", "").strip().lower()
    if not email:
        return jsonify({"success": False, "message": "Thiếu email"}), 400
    with users_lock:
        user = users.get(email)
        if not user:
            return jsonify({"success": False, "message": "Không tìm thấy user"}), 404
        return jsonify({
            "success": True,
            "email": email,
            "username": user.get("username"),
            "image_url": f"/faces/{user.get('image_filename')}"
        })

# Optional: endpoint detect face from an uploaded image and return matched email (not used by current RN login)
@app.route("/detect", methods=["POST"])
def detect():
    """
    Detect faces in uploaded image, but only match against the provided email's saved face.
    Request form-data: { email, photo }
    Returns: { count, faces: [ { email, username, distance, top, right, bottom, left } ] }
    """
    email = (request.form.get("email") or "").strip().lower()
    photo = request.files.get("photo")
    if not email or not photo:
        return jsonify({"success": False, "message": "Thiếu email hoặc file ảnh"}), 400

    # Lấy đường dẫn ảnh đã lưu theo email
    safe_email = email.replace("@", "_at_").replace(".", "_dot_")
    face_path = os.path.join("data", "Faces", safe_email + ".jpg")  # hoặc .png tùy file bạn lưu
    if not os.path.exists(face_path):
        return jsonify({"success": False, "message": "Không tìm thấy ảnh khuôn mặt đã lưu"}), 404

    # Load encoding từ ảnh đã lưu
    known_image = face_recognition.load_image_file(face_path)
    stored_encodings = face_recognition.face_encodings(known_image)
    if not stored_encodings:
        return jsonify({"success": False, "message": "Ảnh đã lưu không có khuôn mặt"}), 500
    stored_encoding = stored_encodings[0]

    # Đọc ảnh gửi lên
    img_array = np.frombuffer(photo.read(), np.uint8)
    img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
    if img is None:
        return jsonify({"success": False, "message": "Ảnh không hợp lệ"}), 400

    # Resize nhỏ để xử lý nhanh hơn
    scale = 0.25
    small_img = cv2.resize(img, (0, 0), fx=scale, fy=scale)
    rgb_small_img = cv2.cvtColor(small_img, cv2.COLOR_BGR2RGB)

    # Phát hiện tất cả khuôn mặt
    face_locations = face_recognition.face_locations(rgb_small_img, model="hog")
    face_encodings = face_recognition.face_encodings(rgb_small_img, face_locations)

    if not face_encodings:
        return jsonify({"success": False, "message": "Không phát hiện khuôn mặt"}), 400

    results = []
    for loc, encoding in zip(face_locations, face_encodings):
        match_email = None
        match_distance = None

        distance = face_recognition.face_distance([stored_encoding], encoding)[0]
        if distance <= FACE_MATCH_THRESHOLD:
            match_email = email
            match_distance = float(distance)

        top, right, bottom, left = [int(p / scale) for p in loc]
        results.append({
            "email": match_email or "Unknown",
            "distance": match_distance,
            "top": top,
            "right": right,
            "bottom": bottom,
            "left": left
        })

    return jsonify({
        "success": True,
        "count": len(results),
        "faces": results
    }), 200

@app.route("/checkin", methods=["POST"])
def checkin():
    email = (request.form.get("email") or "").strip().lower()
    if not email:
        return jsonify({"success": False, "message": "Thiếu email"}), 400
    
    with users_lock:
        if email not in users:
            return jsonify({"success": False, "message": "Không tìm thấy tài khoản"}), 404
    
    from datetime import datetime, date
    today = str(date.today())
    now_time = datetime.now().strftime("%H:%M:%S")

    with checkin_lock:
        records = checkin_records.setdefault(email, [])
        # Nếu hôm nay chưa có bản ghi, tạo mới
        for rec in records:
            if rec["date"] == today:
                rec["checkin"] = now_time
                save_checkin_file()
                return jsonify({"success": True, "message": "Cập nhật giờ check-in", "time": now_time}), 200

        records.append({
            "date": today,
            "checkin": now_time,
            "checkout": None
        })
        save_checkin_file()

    return jsonify({"success": True, "message": "Check-in thành công", "time": now_time}), 200


@app.route("/checkout", methods=["POST"])
def checkout():
    email = (request.form.get("email") or "").strip().lower()
    if not email:
        return jsonify({"success": False, "message": "Thiếu email"}), 400
    
    with users_lock:
        if email not in users:
            return jsonify({"success": False, "message": "Không tìm thấy tài khoản"}), 404
    
    from datetime import datetime, date
    today = str(date.today())
    now_time = datetime.now().strftime("%H:%M:%S")

    with checkin_lock:
        records = checkin_records.get(email, [])
        for rec in records:
            if rec["date"] == today:
                rec["checkout"] = now_time
                save_checkin_file()
                return jsonify({"success": True, "message": "Check-out thành công", "time": now_time}), 200

        # Nếu chưa có bản ghi check-in thì vẫn cho lưu checkout
        records.append({
            "date": today,
            "checkin": None,
            "checkout": now_time
        })
        checkin_records[email] = records
        save_checkin_file()

    return jsonify({"success": True, "message": "Check-out thành công", "time": now_time}), 200

# ----------------- API xem lịch sử -----------------
@app.route("/checkin-history", methods=["GET"])
def checkin_history():
    email = request.args.get("email", "").strip().lower()
    if not email:
        return jsonify({"success": False, "message": "Thiếu email"}), 400
    
    with checkin_lock:
        history = checkin_records.get(email, [])
    
    return jsonify({"success": True, "history": history}), 200

if __name__ == "__main__":
    load_users_file()
    load_checkin_file()  # load thêm dữ liệu checkin
    app.run(host="0.0.0.0", port=5000, debug=True)