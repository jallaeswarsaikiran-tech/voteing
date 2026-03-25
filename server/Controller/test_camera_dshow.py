"""
Quick camera test with DirectShow
"""
import cv2
import sys

print("Testing camera access with DirectShow...")

# Try to open camera with DirectShow
cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)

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

# Show frame briefly
cv2.imshow('Camera Test', frame)
cv2.waitKey(2000)  # Show for 2 seconds

cap.release()
cv2.destroyAllWindows()

print("Test completed successfully")
