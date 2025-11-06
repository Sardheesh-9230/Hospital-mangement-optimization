"""
Hospital Optimization System - Simplified Flask Web Application
==============================================================

A web interface for the Hospital Optimization System that works with CSV data.
This version doesn't require Spark and works with generated CSV files.
"""

from flask import Flask, render_template, request, jsonify, redirect, url_for
from flask_cors import CORS
import os
import sys
import json
from datetime import datetime, timedelta
import logging

# Add src directory to path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'src'))

# Import CSV data loader
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'src'))

from csv_data_loader import CSVDataLoader

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
app.secret_key = 'hospital_optimization_csv_2025'
CORS(app)

# Initialize data loader
data_loader = CSVDataLoader()

@app.route('/')
def index():
    """Main dashboard page"""
    return render_template('index.html')

@app.route('/dashboard')
def dashboard():
    """Hospital optimization dashboard"""
    try:
        # Check if data is available
        availability = data_loader.check_data_availability()
        missing_files = [f for f, available in availability.items() if not available]
        
        if missing_files:
            return render_template('dashboard.html', 
                                 error=f"Missing data files: {', '.join(missing_files)}")
        
        # Get metrics and charts
        metrics = data_loader.get_dashboard_metrics()
        
        return render_template('dashboard.html', 
                             metrics=metrics)
    except Exception as e:
        logger.error(f"Dashboard error: {e}")
        return render_template('dashboard.html', 
                             error=str(e))

@app.route('/staff-scheduling')
def staff_scheduling():
    """Staff scheduling optimization page"""
    return render_template('staff_scheduling.html')

@app.route('/resource-allocation')
def resource_allocation():
    """Resource allocation optimization page"""
    return render_template('resource_allocation.html')

@app.route('/patient-flow')
def patient_flow():
    """Patient flow analysis page"""
    return render_template('patient_flow.html')

@app.route('/demand-forecast')
def demand_forecast():
    """Demand forecasting page"""
    return render_template('demand_forecast.html')

@app.route('/settings')
def settings():
    """Configuration settings page"""
    return render_template('settings.html')

@app.route('/data-status')
def data_status():
    """Show data generation and loading status"""
    try:
        availability = data_loader.check_data_availability()
        stats = data_loader.get_summary_stats()
        
        return render_template('data_status.html', 
                             availability=availability,
                             stats=stats)
    except Exception as e:
        logger.error(f"Data status error: {e}")
        return render_template('data_status.html', 
                             error=str(e))

# API Routes
@app.route('/api/status')
def api_status():
    """Get system status"""
    availability = data_loader.check_data_availability()
    all_available = all(availability.values())
    
    return jsonify({
        'data_available': all_available,
        'files_status': availability,
        'timestamp': datetime.now().isoformat()
    })

@app.route('/api/metrics')
def api_metrics():
    """Get current metrics"""
    try:
        metrics = data_loader.get_dashboard_metrics()
        return jsonify(metrics)
    except Exception as e:
        logger.error(f"API metrics error: {e}")
        return jsonify({'error': str(e)})

@app.route('/api/charts/staff-distribution')
def api_staff_distribution():
    """Get staff distribution chart data"""
    try:
        chart_data = data_loader.get_staff_distribution_chart()
        return jsonify(chart_data)
    except Exception as e:
        logger.error(f"Staff distribution chart error: {e}")
        return jsonify({'error': str(e), 'labels': [], 'values': []})

@app.route('/api/charts/resource-utilization')
def api_resource_utilization():
    """Get resource utilization chart data"""
    try:
        chart_data = data_loader.get_resource_utilization_chart()
        return jsonify(chart_data)
    except Exception as e:
        logger.error(f"Resource utilization chart error: {e}")
        return jsonify({'error': str(e), 'labels': [], 'values': []})

@app.route('/api/optimize/staff', methods=['POST'])
def api_optimize_staff():
    """Run staff scheduling optimization"""
    try:
        result = data_loader.optimize_staff_scheduling()
        return jsonify(result)
    except Exception as e:
        logger.error(f"Staff optimization error: {e}")
        return jsonify({
            'status': 'error',
            'message': str(e)
        })

@app.route('/api/optimize/resources', methods=['POST'])
def api_optimize_resources():
    """Run resource allocation optimization"""
    try:
        result = data_loader.optimize_resource_allocation()
        return jsonify(result)
    except Exception as e:
        logger.error(f"Resource optimization error: {e}")
        return jsonify({
            'status': 'error',
            'message': str(e)
        })

@app.route('/api/generate-data', methods=['POST'])
def api_generate_data():
    """Trigger data generation"""
    try:
        import subprocess
        import os
        
        # Run the data generation script
        script_path = os.path.join(os.path.dirname(__file__), '..', 'generate_data.py')
        result = subprocess.run([sys.executable, script_path], 
                              capture_output=True, text=True, cwd=os.path.dirname(script_path))
        
        if result.returncode == 0:
            return jsonify({
                'status': 'success',
                'message': 'Data generation completed successfully',
                'output': result.stdout
            })
        else:
            return jsonify({
                'status': 'error',
                'message': 'Data generation failed',
                'error': result.stderr
            })
            
    except Exception as e:
        logger.error(f"Data generation error: {e}")
        return jsonify({
            'status': 'error',
            'message': str(e)
        })

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    print("🏥 Hospital Optimization System (CSV Mode)")
    print("=" * 50)
    print("🚀 Starting Flask server...")
    print("📊 Dashboard will be available at: http://localhost:5000")
    
    # Check if data exists
    data_dir = os.path.join(os.path.dirname(__file__), '..', 'data', 'csv')
    if not os.path.exists(data_dir) or not os.listdir(data_dir):
        print("⚠️  No CSV data found. Generate data first:")
        print("   python generate_data.py")
    else:
        print("✅ CSV data directory found")
    
    try:
        app.run(debug=True, host='0.0.0.0', port=5000, threaded=True)
    except KeyboardInterrupt:
        print("\n🛑 Shutting down...")
        print("✅ Cleanup complete")