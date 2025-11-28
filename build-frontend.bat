@echo off
echo Building Hospital Optimization React Frontend...
echo.

REM Navigate to frontend directory
cd /d "%~dp0\frontend"

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
    if errorlevel 1 (
        echo Failed to install dependencies!
        pause
        exit /b 1
    )
) else (
    echo Dependencies already installed.
)

echo.
echo Building React app for production...
npm run build

if errorlevel 1 (
    echo Build failed!
    pause
    exit /b 1
) else (
    echo.
    echo ✅ Build completed successfully!
    echo React app is ready to be served by Flask backend.
    echo.
    echo To start the application:
    echo   1. Run: python webapp\app.py
    echo   2. Open: http://localhost:5000
    echo.
)

pause