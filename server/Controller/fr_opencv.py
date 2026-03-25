"""
Face Recognition using OpenCV (no dlib dependency)
Simple and reliable face detection and matching
"""
import cv2
import os
import sys
import numpy as np
from PIL import Image

# Get faces directory
script_dir = os.path.dirname(os.path.abspath(__file__))
faces_dir = os.path.join(script_dir, '..', 'Faces')
faces_dir = os.path.abspath(faces_dir)

print(f"Loading face images from: {faces_dir}")

# Load OpenCV's pre-trained face detector
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

# Load known faces
known_faces = {}

for filename in os.listdir(faces_dir):
    if filename.lower().endswith(('.jpg', '.jpeg', '.png')) and filename != 'temp.jpg':
        filepath = os.path.join(faces_dir, filename)
        username = os.path.splitext(filename)[0]
        
        try:
            print(f"Loading: {filename} -> {username}")
            # Load image
            img = cv2.imread(filepath)
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            
            # Detect face
            faces = face_cascade.detectMultiScale(gray, 1.3, 5)
            
            if len(faces) > 0:
                # Get the first face
                (x, y, w, h) = faces[0]
                face_img = gray[y:y+h, x:x+w]
                # Resize to standard size
                face_img = cv2.resize(face_img, (100, 100))
                known_faces[username] = face_img
                print(f"  [OK] Loaded")
            else:
                print(f"  [WARN] No face detected")
        except Exception as e:
            print(f"  [ERROR] {e}")

if len(known_faces) == 0:
    print("\n[ERROR] No face images loaded!")
    print("Please add face images to server/Faces/")
    sys.exit(1)

print(f"\n[OK] Loaded {len(known_faces)} face(s)")
print(f"Users: {', '.join(known_faces.keys())}")
print("\nOpening camera...")

# Open camera with DirectShow backend (more reliable on Windows)
cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)
cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

if not cap.isOpened():
    print("[ERROR] Cannot open camera!")
    sys.exit(1)

print("[OK] Camera opened")
print("Show your face to the camera...")
print("Press 'q' to quit")

detected_users = []
frame_count = 0
max_frames = 100

while frame_count < max_frames:
    frame_count += 1
    ret, frame = cap.read()
    
    if not ret:
        print("[ERROR] Cannot read frame")
        break
    
    # Convert to grayscale
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    
    # Detect faces
    faces = face_cascade.detectMultiScale(gray, 1.3, 5)
    
    for (x, y, w, h) in faces:
        # Extract face
        face_img = gray[y:y+h, x:x+w]
        face_img = cv2.resize(face_img, (100, 100))
        
        # Compare with known faces
        best_match = None
        best_score = float('inf')
        
        for username, known_face in known_faces.items():
            # Calculate difference
            diff = cv2.absdiff(face_img, known_face)
            score = np.sum(diff)
            
            if score < best_score:
                best_score = score
                best_match = username
        
        # If match is good enough (threshold)
        if best_score < 1000000:  # Adjust threshold as needed
            detected_users.append(best_match)
            print(f"Frame {frame_count}: Detected {best_match} (score: {best_score})")
            
            # Draw rectangle and name
            cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 255, 0), 2)
            cv2.putText(frame, best_match, (x, y-10), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 0), 2)
    
    # Show frame
    cv2.imshow('Face Recognition - Press Q to quit', frame)
    
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()

# Determine most common user
if len(detected_users) > 0:
    most_common = max(set(detected_users), key=detected_users.count)
    print(f"\n[OK] Face recognized: {most_common}")
    print(most_common)  # This is what the backend reads
else:
    print("\n[ERROR] No face recognized")
    sys.exit(1)
