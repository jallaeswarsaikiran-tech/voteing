"""
Real-time face recognition without pre-encoding
Loads and encodes face images on-the-fly
"""
import cv2
import face_recognition
import os
import sys

# Get faces directory
script_dir = os.path.dirname(os.path.abspath(__file__))
faces_dir = os.path.join(script_dir, '..', 'Faces')
faces_dir = os.path.abspath(faces_dir)

print(f"Loading face images from: {faces_dir}")

# Load known faces
known_face_encodings = []
known_face_names = []

for filename in os.listdir(faces_dir):
    if filename.lower().endswith(('.jpg', '.jpeg', '.png')) and filename != 'temp.jpg':
        filepath = os.path.join(faces_dir, filename)
        username = os.path.splitext(filename)[0]
        
        try:
            print(f"Loading: {filename} → {username}")
            # Load image
            image = face_recognition.load_image_file(filepath)
            # Get encoding
            encodings = face_recognition.face_encodings(image)
            
            if len(encodings) > 0:
                known_face_encodings.append(encodings[0])
                known_face_names.append(username)
                print(f"  ✓ Loaded")
            else:
                print(f"  ✗ No face detected")
        except Exception as e:
            print(f"  ✗ Error: {e}")

if len(known_face_encodings) == 0:
    print("\n✗ No face encodings loaded!")
    print("Please add face images to server/Faces/")
    sys.exit(1)

print(f"\n✓ Loaded {len(known_face_encodings)} face(s)")
print(f"Users: {', '.join(known_face_names)}")
print("\nOpening camera...")

# Open camera
cap = cv2.VideoCapture(0)
cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

if not cap.isOpened():
    print("✗ Cannot open camera!")
    sys.exit(1)

print("✓ Camera opened")
print("Show your face to the camera...")
print("Press 'q' to quit")

detected_faces = []
frame_count = 0
max_frames = 100

while frame_count < max_frames:
    frame_count += 1
    ret, frame = cap.read()
    
    if not ret:
        print("✗ Cannot read frame")
        break
    
    # Resize frame for faster processing
    small_frame = cv2.resize(frame, (0, 0), fx=0.5, fy=0.5)
    rgb_small_frame = cv2.cvtColor(small_frame, cv2.COLOR_BGR2RGB)
    
    # Find faces
    face_locations = face_recognition.face_locations(rgb_small_frame)
    
    if len(face_locations) > 0:
        # Get encodings for detected faces
        face_encodings = face_recognition.face_encodings(rgb_small_frame, face_locations)
        
        for face_encoding in face_encodings:
            # Compare with known faces
            matches = face_recognition.compare_faces(known_face_encodings, face_encoding, tolerance=0.6)
            
            if True in matches:
                match_index = matches.index(True)
                name = known_face_names[match_index]
                detected_faces.append(name)
                print(f"Frame {frame_count}: Detected {name}")
    
    # Show frame
    cv2.imshow('Face Recognition - Press Q to quit', frame)
    
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()

# Determine most common face
if len(detected_faces) > 0:
    most_common = max(set(detected_faces), key=detected_faces.count)
    print(f"\n✓ Face recognized: {most_common}")
    print(most_common)  # This is what the backend reads
else:
    print("\n✗ No face recognized")
    sys.exit(1)
