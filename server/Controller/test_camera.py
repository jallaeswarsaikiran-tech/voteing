"""
Quick camera test
"""
import cv2
import sys

print("Testing camera access...")

# Try to open camera
cap = cv2.VideoCapture(0)

if not cap.isOpened():
    print("[ERROR] Cannot open camera!")
    sys.exit(1)

print("[OK] Camera opened")

# Try to read a frame
ret, frame = cap.read()

if not ret:
    print("[ERROR] Cannot read from camera!")
    cap.release()
    sys.exit(1)

print("[OK] Camera is working!")
print(f"Frame size: {frame.shape}")

cap.release()
cv2.destroyAllWindows()

print("Test completed successfully")
