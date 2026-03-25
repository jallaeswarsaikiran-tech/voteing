"""
Simple face encoding script using face_recognition's built-in image loading
"""
import face_recognition
import os
import pickle

# Get faces directory
script_dir = os.path.dirname(os.path.abspath(__file__))
faces_dir = os.path.join(script_dir, '..', 'Faces')
faces_dir = os.path.abspath(faces_dir)

print(f"Faces directory: {faces_dir}")

# Lists to store encodings and names
encoded_face_train = []
classNames = []

# Process each image
for filename in os.listdir(faces_dir):
    if filename.lower().endswith(('.jpg', '.jpeg', '.png')) and filename != 'temp.jpg':
        filepath = os.path.join(faces_dir, filename)
        username = os.path.splitext(filename)[0]
        
        print(f"\nProcessing: {filename}")
        print(f"Username: {username}")
        
        try:
            # Load image using face_recognition (handles format automatically)
            image = face_recognition.load_image_file(filepath)
            print(f"Image loaded: {image.shape}")
            
            # Get face encodings
            encodings = face_recognition.face_encodings(image)
            
            if len(encodings) > 0:
                # Use the first face found
                encoded_face_train.append(encodings[0])
                classNames.append(username)
                print(f"✓ Face encoded successfully!")
            else:
                print(f"✗ No face detected in image")
                
        except Exception as e:
            print(f"✗ Error processing {filename}: {e}")

print(f"\n{'='*50}")
print(f"Total faces encoded: {len(encoded_face_train)}")
print(f"Usernames: {classNames}")
print(f"{'='*50}")

# Save encodings to file
if len(encoded_face_train) > 0:
    encodings_file = os.path.join(script_dir, 'face_encodings.pkl')
    with open(encodings_file, 'wb') as f:
        pickle.dump({'encodings': encoded_face_train, 'names': classNames}, f)
    print(f"\n✓ Encodings saved to: {encodings_file}")
    print("\nYou can now use fr_simple.py for face recognition!")
else:
    print("\n✗ No faces were encoded!")
