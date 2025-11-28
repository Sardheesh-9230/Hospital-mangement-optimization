@echo off
title Hospital Optimization System

echo.
echo ================================
echo Hospital Optimization System
echo ================================
echo.
echo This will start both the Flask backend (API) and React frontend
echo.

REM Check if Python is available
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python is not installed or not in PATH
    echo Please install Python 3.8+ and try again
    pause
    exit /b 1
)

REM Check if Node.js is available
node --version >nul 2>&1
if errorlevel 1 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js 16+ and try again
    pause
    exit /b 1
)

echo ✅ Python and Node.js found
echo.

REM Start Flask backend in a new window
echo 🚀 Starting Flask backend...
start "Hospital Optimization - Flask Backend" cmd /k "cd /d %~dp0webapp && echo Starting Flask API server... && python app.py"

REM Wait a moment for Flask to start
timeout /t 3 /nobreak >nul

REM Navigate to frontend directory and start React
echo 🎨 Starting React frontend...
cd /d "%~dp0frontend"

REM Check if node_modules exists
if not exist "node_modules" (
    echo 📦 Installing React dependencies...
    npm install
    if errorlevel 1 (
        echo Failed to install dependencies!
        pause
        exit /b 1
    )
)

echo 🌐 Starting React development server...
echo.
echo ================================
echo   APPLICATION URLS
echo ================================
echo Flask API:      http://localhost:5000
echo React App:      http://localhost:3000
echo ================================
echo.
echo The React app will open automatically in your browser
echo Both servers will run until you close their windows
echo.

npm start

echo.
echo Servers stopped. Press any key to exit...
pause >nul