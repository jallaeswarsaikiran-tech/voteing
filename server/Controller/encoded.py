import face_recognition
import os
import numpy as np
from PIL import Image

# Automatically get the correct path
script_dir = os.path.dirname(os.path.abspath(__file__))
path = os.path.join(script_dir, '..', 'Faces')
path = os.path.abspath(path)
print(f"Path: {path}")

if not os.path.exists(path):
    print(f"Directory {path} does not exist.")
else:
    classNames = [os.path.splitext(file)[0] for file in os.listdir(path) if os.path.isfile(os.path.join(path, file)) and file.lower().endswith(('.jpg', '.jpeg', '.png')) and file != 'temp.jpg']
    print(f"Class names: {classNames}")

    images = []
    for file in os.listdir(path):
        if file.lower().endswith(('.jpg', '.jpeg', '.png')) and file != 'temp.jpg':
            file_path = os.path.join(path, file)
            try:
                # Load image using PIL
                img = Image.open(file_path)
                # Convert to RGB if needed
                if img.mode != 'RGB':
                    img = img.convert('RGB')
                # Convert to numpy array
                img_array = np.array(img)
                images.append(img_array)
                print(f"Loaded: {file} - Shape: {img_array.shape}")
            except Exception as e:
                print(f"Failed to load image {file_path}: {e}")

    def findEncodings(images):
        encodeList = []
        for idx, img in enumerate(images):
            try:
                print(f"\nProcessing image {idx+1}/{len(images)}")
                print(f"Shape: {img.shape}, dtype: {img.dtype}")

                # Resize if too large
                max_size = 800
                if img.shape[0] > max_size or img.shape[1] > max_size:
                    # Use PIL for resizing
                    pil_img = Image.fromarray(img)
                    pil_img.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)
                    img = np.array(pil_img)
                    print(f"Resized to: {img.shape}")

                # Find face encodings
                print("Detecting faces...")
                encodings = face_recognition.face_encodings(img)
                if encodings:
                    encoded_face = encodings[0]
                    encodeList.append(encoded_face)
                    print(f"✓ Face encoding generated successfully!")
                else:
                    print(f"✗ No faces detected in the image")
            except Exception as e:
                print(f"✗ Error: {e}")
                import traceback
                traceback.print_exc()
        return encodeList

    encoded_face_train = findEncodings(images)
    print(f"Number of faces encoded: {len(encoded_face_train)}")
    print("Face encoding completed successfully!")
    #This file changes the large size images to small size and also converts accordingly to rgb format.
