@echo off
echo Starting backend with face recognition support...
echo.

cd /d %~dp0..

if not exist venv_face (
    echo [ERROR] Virtual environment not found!
    echo Please run: setup_face_recognition_python310.bat
    echo.
    pause
    exit /b 1
)

echo Activating virtual environment...
call venv_face\Scripts\activate.bat


