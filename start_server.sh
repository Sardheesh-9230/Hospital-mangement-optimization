#!/bin/bash

# Hospital Optimization System Startup Script
# This script starts the Flask web application and provides Spark UI access

echo "========================================="
echo "Hospital Optimization System (Full Mode)"
echo "========================================="
echo

# Check if Python is available
if ! command -v python3 &> /dev/null; then
    echo "❌ ERROR: Python 3 is not installed or not in PATH"
    echo "Please install Python 3.8 or higher"
    exit 1
fi

# Check if Java is available (required for Spark)
if ! command -v java &> /dev/null; then
    echo "⚠️ WARNING: Java not found. Spark features will be limited."
    echo "For full functionality, install Java 8 or 11"
else
    echo "✅ Java found - Full Spark integration available"
fi

# Check if requirements are installed
echo "📦 Checking Python dependencies..."
python3 -c "import flask, pyspark" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "Installing required packages..."
    pip3 install -r requirements.txt
fi

echo
echo "🚀 Starting Hospital Optimization Web Application (Full Mode)..."
echo
echo "🌐 Web Dashboard: http://localhost:5000"
echo "⚡ Spark UI: http://localhost:4040 (available after Spark starts)"
echo
echo "🔥 Advanced Features Enabled:"
echo "  🤖 Apache Spark distributed processing"
echo "  📊 Advanced machine learning models"
echo "  🔄 Real-time stream processing"
echo "  💾 Big data analytics capabilities"
echo
echo "Press Ctrl+C to stop the application"
echo

# Change to webapp directory and start Flask app
cd webapp
python3 app.py