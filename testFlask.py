from flask import Flask, request, jsonify
import face_recognition
import numpy as np
import cv2
import os

app = Flask(__name__)

known_encodings = []
known_names = []

def load_known_faces(folder='Faces'):
    print("🔁 Đang tải khuôn mặt...")
    for filename in os.listdir(folder):
        if filename.lower().endswith(('.jpg', '.jpeg', '.png')):
            path = os.path.join(folder, filename)
            name = os.path.splitext(filename)[0]

            image = face_recognition.load_image_file(path)
            encodings = face_recognition.face_encodings(image)

            if encodings:
                known_encodings.append(encodings[0])
                known_names.append(name)
                print(f"✅ Đã tải: {name}")
            else:
                print(f"⚠️ Không phát hiện mặt trong: {filename}")
    print("✅ Tải xong toàn bộ")

load_known_faces()

@app.route('/detect', methods=['POST'])
def detect_faces():
    if 'photo' not in request.files:
        return jsonify({'error': 'Thiếu ảnh'}), 400

    file = request.files['photo']
    img_array = np.frombuffer(file.read(), np.uint8)
    img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)

    if img is None:
        return jsonify({'error': 'Ảnh không hợp lệ'}), 400

    # --- Resize nhỏ để xử lý nhanh hơn ---
    scale = 0.15
    small_img = cv2.resize(img, (0, 0), fx=scale, fy=scale)
    rgb_small_img = cv2.cvtColor(small_img, cv2.COLOR_BGR2RGB)
    
    face_locations = face_recognition.face_locations(rgb_small_img)
    face_encodings = face_recognition.face_encodings(rgb_small_img, face_locations)

    results = []
    for loc, face_encoding in zip(face_locations, face_encodings):
        distances = face_recognition.face_distance(known_encodings, face_encoding)
        best_match_index = np.argmin(distances) if len(distances) > 0 else None

        name = "Unknown"
        if best_match_index is not None and distances[best_match_index] < 0.45:
            name = known_names[best_match_index]

        top, right, bottom, left = [int(p / scale) for p in loc]
        results.append({
            'name': name,
            'top': top,
            'right': right,
            'bottom': bottom,
            'left': left
        })
    return jsonify({
        'count': len(results),
        'faces': results
    })
    
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, threaded=True)
