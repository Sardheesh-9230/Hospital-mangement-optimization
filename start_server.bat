@echo off
REM Hospital Optimization System Startup Script
REM This script starts the Flask web application and provides Spark UI access

echo =========================================
echo Hospital Optimization System (Full Mode)
echo =========================================
echo.

REM Check if Python is available
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8 or higher
    pause
    exit /b 1
)

REM Check if Java is available (required for Spark)
java -version >nul 2>&1
if errorlevel 1 (
    echo ⚠️ WARNING: Java not found. Spark features will be limited.
    echo For full functionality, install Java 8 or 11
) else (
    echo ✅ Java found - Full Spark integration available
)

REM Check if requirements are installed
echo 📦 Checking Python dependencies...
python -c "import flask, pyspark" 2>nul
if errorlevel 1 (
    echo Installing required packages...
    pip install -r requirements.txt
)

echo.
echo 🚀 Starting Hospital Optimization Web Application (Full Mode)...
echo.
echo 🌐 Web Dashboard: http://localhost:5000
echo ⚡ Spark UI: http://localhost:4040 (available after Spark starts)
echo.
echo 🔥 Advanced Features Enabled:
echo   🤖 Apache Spark distributed processing
echo   📊 Advanced machine learning models
echo   🔄 Real-time stream processing
echo   💾 Big data analytics capabilities
echo.
echo Press Ctrl+C to stop the application
echo.

REM Change to webapp directory and start Flask app
cd webapp
python app.py

pause