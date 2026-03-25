"""
Face Recognition using OpenCV with Hand Detection
Prevents verification when hands are covering the face
"""
import cv2
import os
import sys
import numpy as np
import time

# Get faces directory
script_dir = os.path.dirname(os.path.abspath(__file__))
faces_dir = os.path.join(script_dir, '..', 'Faces')
faces_dir = os.path.abspath(faces_dir)

print(f"Loading face images from: {faces_dir}")

# Load OpenCV's pre-trained detectors
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

# Try to load eye cascade, but continue if not available
try:
    eye_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_eye.xml')
    eye_detection_enabled = True
    print("[OK] Eye detection enabled")
except:
    eye_detection_enabled = False
    print("[WARN] Eye detection disabled")

# Load known faces
known_faces = {}

for filename in os.listdir(faces_dir):
    if filename.lower().endswith(('.jpg', '.jpeg', '.png')) and filename != 'temp.jpg':
        filepath = os.path.join(faces_dir, filename)
        username = os.path.splitext(filename)[0]
        
        try:
            print(f"Loading: {filename} -> {username}")
            img = cv2.imread(filepath)
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            
            faces = face_cascade.detectMultiScale(gray, 1.3, 5)
            
            if len(faces) > 0:
                (x, y, w, h) = faces[0]
                face_img = gray[y:y+h, x:x+w]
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

# Try to release any existing camera instances
try:
    temp_cap = cv2.VideoCapture(0)
    temp_cap.release()
    cv2.destroyAllWindows()
except:
    pass

# Small delay to ensure camera is released
time.sleep(0.5)

# Open camera with DirectShow backend (more reliable on Windows)
cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)
cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

if not cap.isOpened():
    print("[ERROR] Cannot open camera!")
    print("Please ensure:")
    print("  - Camera is connected")
    print("  - No other application is using the camera")
    print("  - Camera drivers are installed")
    sys.exit(1)

print("[OK] Camera opened")
print("Show your face to the camera...")
print("Keep your hands away from your face!")
print("Press 'q' to quit")

# Test camera by reading one frame
ret, test_frame = cap.read()
if not ret:
    print("[ERROR] Cannot read from camera!")
    print("Camera may be in use by another application")
    cap.release()
    sys.exit(1)

print("[OK] Camera is working")

detected_users = []
frame_count = 0
max_frames = 150  # Increased to 150 frames for better accuracy
warning_shown = False

def check_face_quality(face_gray, face_region):
    """Check if face is clear and not obstructed - Adjusted for lower quality cameras"""
    x, y, w, h = face_region
    
    # Check 1: Detect eyes in face region (only if enabled)
    if eye_detection_enabled:
        eyes = eye_cascade.detectMultiScale(face_gray, 1.1, 3)  # Reduced minNeighbors from 5 to 3
        
        if len(eyes) < 1:  # Changed from 2 to 1 - at least one eye visible
            return False, "Eyes not clearly visible"
    
    # Check 2: Calculate face variance (blur detection) - More lenient for low quality cameras
    laplacian_var = cv2.Laplacian(face_gray, cv2.CV_64F).var()
    
    if laplacian_var < 30:  # Reduced from 50 to 30 for lower quality cameras
        return False, "Face is blurry or obstructed"
    
    # Check 3: Check brightness - Wider range for different lighting
    mean_brightness = np.mean(face_gray)
    
    if mean_brightness < 30 or mean_brightness > 220:  # Wider range: was 50-200, now 30-220
        return False, "Poor lighting conditions"
    
    return True, "Face quality OK"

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
    
    if len(faces) == 0:
        # No face detected
        cv2.putText(frame, "No face detected", (10, 30), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
    elif len(faces) > 1:
        # Multiple faces detected
        cv2.putText(frame, "Multiple faces detected! Only one person allowed", (10, 30), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
        for (x, y, w, h) in faces:
            cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 0, 255), 2)
    else:
        # Single face detected
        (x, y, w, h) = faces[0]
        face_gray = gray[y:y+h, x:x+w]
        
        # Check face quality
        is_quality_ok, quality_msg = check_face_quality(face_gray, (x, y, w, h))
        
        if not is_quality_ok:
            # Face quality issue
            cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 165, 255), 2)
            cv2.putText(frame, quality_msg, (10, 30), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 165, 255), 2)
            cv2.putText(frame, "Remove hands from face!", (10, 60), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
            
            if not warning_shown:
                print(f"[WARNING] {quality_msg} - Keep hands away from face!")
                warning_shown = True
        else:
            # Face quality is good, proceed with recognition
            warning_shown = False
            face_img = cv2.resize(face_gray, (100, 100))
            
            # Compare with known faces
            best_match = None
            best_score = float('inf')
            
            for username, known_face in known_faces.items():
                diff = cv2.absdiff(face_img, known_face)
                score = np.sum(diff)
                
                if score < best_score:
                    best_score = score
                    best_match = username
            
            # If match is good enough - Balanced threshold for security and usability
            # Lower score = better match. Reject if score is too high (poor match)
            if best_score < 1000000:  # Balanced threshold: strict but usable
                detected_users.append(best_match)
                print(f"Frame {frame_count}: Detected {best_match} (score: {best_score})")
                
                # Draw green rectangle and name
                cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 255, 0), 2)
                cv2.putText(frame, best_match, (x, y-10), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 0), 2)
                cv2.putText(frame, f"Match: {best_score}", (10, 60), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
                cv2.putText(frame, "Face recognized!", (10, 30), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
            else:
                # No good match - show warning with score
                cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 0, 255), 2)
                cv2.putText(frame, f"REJECTED - Score: {best_score}", (x, y-10), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 255), 2)
                cv2.putText(frame, "UNKNOWN FACE - Access Denied", (10, 30), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
                cv2.putText(frame, f"Best: {best_match} ({best_score}, need: <1000000)", (10, 60), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 255), 2)
                print(f"Frame {frame_count}: REJECTED - best was {best_match} with score {best_score} (threshold: 1000000)")
    
    # Show frame counter
    cv2.putText(frame, f"Frame: {frame_count}/{max_frames}", (10, frame.shape[0] - 10), 
               cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
    
    # Show frame
    cv2.imshow('Face Recognition - Press Q to quit', frame)
    
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()

# Additional cleanup
try:
    cv2.waitKey(1)
except:
    pass

# Determine most common user (need at least 7 valid detections for good security)
if len(detected_users) >= 7:  # Balanced: 7 detections for security without being too strict
    most_common = max(set(detected_users), key=detected_users.count)
    detection_count = detected_users.count(most_common)
    confidence = (detection_count / len(detected_users)) * 100
    
    # Require at least 70% confidence (5 out of 7 must be same person)
    if confidence < 70:
        print(f"\n[ERROR] Low confidence: {confidence:.1f}% ({detection_count}/{len(detected_users)} frames)")
        print("Face recognition confidence too low.")
        print(f"Detected users: {detected_users}")
        print("Multiple different faces detected. Access denied.")
        sys.exit(1)
    
    print(f"\n[OK] Face recognized: {most_common}")
    print(f"Confidence: {confidence:.1f}% ({detection_count}/{len(detected_users)} frames)")
    print(f"All detections: {detected_users}")
    print(most_common)  # This is what the backend reads
else:
    print(f"\n[ERROR] Insufficient valid face detections ({len(detected_users)}/7 required)")
    print("Face does not match any registered user closely enough.")
    print(f"Detections: {detected_users}")
    print("\nPossible reasons:")
    print("  - You are not a registered user")
    print("  - Your face image is not in server/Faces/ folder")
    print("  - Poor lighting or camera quality")
    print("  - Face not clearly visible")
    if eye_detection_enabled:
        print("  - Eyes not visible")
    print("  - Hands covering face")
    print("\nTips for better recognition:")
    print("  - Ensure good lighting (not too dark or bright)")
    print("  - Face the camera directly")
    print("  - Remove hands from face")
    print("  - Stay still in front of camera")
    sys.exit(1)