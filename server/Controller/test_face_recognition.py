"""
Test script to verify face recognition setup
Run this after installing dependencies to ensure everything works
"""

import sys
import os

def test_imports():
    """Test if all required packages are installed"""
    print("=" * 50)
    print("Testing Face Recognition Dependencies")
    print("=" * 50)
    print()
    
    tests_passed = 0
    tests_failed = 0
    
    # Test 1: face_recognition
    try:
        import face_recognition
        print("✓ face_recognition imported successfully")
        print(f"  Version: {face_recognition.__version__ if hasattr(face_recognition, '__version__') else 'Unknown'}")
        tests_passed += 1
    except ImportError as e:
        print(f"✗ face_recognition import failed: {e}")
        tests_failed += 1
    
    print()
    
    # Test 2: cv2 (OpenCV)
    try:
        import cv2
        print("✓ OpenCV (cv2) imported successfully")
        print(f"  Version: {cv2.__version__}")
        tests_passed += 1
    except ImportError as e:
        print(f"✗ OpenCV import failed: {e}")
        tests_failed += 1
    
    print()
    
    # Test 3: dlib
    try:
        import dlib
        print("✓ dlib imported successfully")
        print(f"  Version: {dlib.__version__ if hasattr(dlib, '__version__') else 'Unknown'}")
        tests_passed += 1
    except ImportError as e:
        print(f"✗ dlib import failed: {e}")
        tests_failed += 1
    
    print()
    
    # Test 4: numpy
    try:
        import numpy as np
        print("✓ NumPy imported successfully")
        print(f"  Version: {np.__version__}")
        tests_passed += 1
    except ImportError as e:
        print(f"✗ NumPy import failed: {e}")
        tests_failed += 1
    
    print()
    print("=" * 50)
    print(f"Results: {tests_passed} passed, {tests_failed} failed")
    print("=" * 50)
    
    if tests_failed == 0:
        print()
        print("🎉 All dependencies installed correctly!")
        print()
        print("Next steps:")
        print("1. Run: python encoded.py")
        print("2. Run: python fr.py")
        print("3. Start backend and test in browser")
        return True
    else:
        print()
        print("❌ Some dependencies are missing!")
        print()
        print("Please install missing packages:")
        print("pip install face-recognition opencv-python dlib numpy")
        return False

def test_camera():
    """Test if camera is accessible"""
    print()
    print("=" * 50)
    print("Testing Camera Access")
    print("=" * 50)
    print()
    
    try:
        import cv2
        cap = cv2.VideoCapture(0)
        
        if not cap.isOpened():
            print("✗ Camera not accessible")
            print("  Check camera permissions in Windows Settings")
            return False
        
        ret, frame = cap.read()
        cap.release()
        
        if ret:
            print("✓ Camera is accessible")
            print(f"  Frame size: {frame.shape}")
            return True
        else:
            print("✗ Could not read from camera")
            return False
            
    except Exception as e:
        print(f"✗ Camera test failed: {e}")
        return False

def test_faces_directory():
    """Test if Faces directory exists and has images"""
    print()
    print("=" * 50)
    print("Testing Faces Directory")
    print("=" * 50)
    print()
    
    script_dir = os.path.dirname(os.path.abspath(__file__))
    faces_dir = os.path.join(script_dir, '..', 'Faces')
    faces_dir = os.path.abspath(faces_dir)
    
    if not os.path.exists(faces_dir):
        print(f"✗ Faces directory not found: {faces_dir}")
        return False
    
    print(f"✓ Faces directory found: {faces_dir}")
    
    # Count image files
    image_files = [f for f in os.listdir(faces_dir) 
                   if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
    
    if len(image_files) == 0:
        print("✗ No face images found in Faces directory")
        print("  Add face images (username.jpg) to server/Faces/")
        return False
    
    print(f"✓ Found {len(image_files)} face image(s):")
    for img in image_files:
        username = os.path.splitext(img)[0]
        print(f"  - {img} → Username: {username}")
    
    return True

def main():
    """Run all tests"""
    print()
    print("🔍 Face Recognition Setup Verification")
    print()
    
    # Test imports
    imports_ok = test_imports()
    
    if not imports_ok:
        print()
        print("Please install missing dependencies first!")
        sys.exit(1)
    
    # Test camera
    camera_ok = test_camera()
    
    # Test faces directory
    faces_ok = test_faces_directory()
    
    print()
    print("=" * 50)
    print("Final Summary")
    print("=" * 50)
    print()
    print(f"Dependencies: {'✓ OK' if imports_ok else '✗ FAILED'}")
    print(f"Camera:       {'✓ OK' if camera_ok else '✗ FAILED'}")
    print(f"Face Images:  {'✓ OK' if faces_ok else '✗ FAILED'}")
    print()
    
    if imports_ok and camera_ok and faces_ok:
        print("🎉 Everything is ready!")
        print()
        print("You can now:")
        print("1. Generate encodings: python encoded.py")
        print("2. Test recognition:   python fr.py")
        print("3. Start backend and test in browser")
    else:
        print("⚠️  Some issues need to be fixed")
        print()
        if not camera_ok:
            print("Camera issue: Check Windows Settings → Privacy → Camera")
        if not faces_ok:
            print("Face images: Add images to server/Faces/ directory")
    
    print()

if __name__ == "__main__":
    main()
