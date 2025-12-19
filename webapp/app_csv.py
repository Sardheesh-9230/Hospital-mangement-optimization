"""
Hospital Optimization System - Simplified Flask Web Application
==============================================================

A web interface for the Hospital Optimization System that works with CSV data.
This version doesn't require Spark and works with generated CSV files.
"""

from flask import Flask, render_template, request, jsonify, redirect, url_for, send_file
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
from report_exporter import export_to_pdf, export_to_excel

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

# Export API Routes
@app.route('/api/export/staff-schedule/<format>')
def export_staff_schedule(format):
    """Export staff schedule as PDF or Excel"""
    try:
        # Get optimization results
        result = data_loader.optimize_staff_scheduling()
        
        if result.get('status') == 'error':
            return jsonify({'error': result.get('message', 'Failed to get schedule data')}), 400
        
        # Prepare data for export
        export_data = {
            'status': result.get('status', 'success'),
            'fitness_score': result.get('fitness_score', 0),
            'coverage_rate': result.get('coverage_rate', 0),
            'cost_efficiency': result.get('cost_efficiency', 0),
            'staff_utilization': result.get('staff_utilization', 0),
            'schedule': result.get('schedule', [])
        }
        
        # Generate file
        output_dir = os.path.join(os.path.dirname(__file__), '..', 'output')
        
        if format.lower() == 'pdf':
            filepath = export_to_pdf(export_data, 'staff_schedule', output_dir)
            mimetype = 'application/pdf'
        elif format.lower() == 'excel':
            filepath = export_to_excel(export_data, 'staff_schedule', output_dir)
            mimetype = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        else:
            return jsonify({'error': 'Invalid format. Use "pdf" or "excel"'}), 400
        
        return send_file(
            filepath,
            mimetype=mimetype,
            as_attachment=True,
            download_name=os.path.basename(filepath)
        )
        
    except Exception as e:
        logger.error(f"Export error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/export/resource-allocation/<format>')
def export_resource_allocation(format):
    """Export resource allocation as PDF or Excel"""
    try:
        # Get optimization results
        result = data_loader.optimize_resource_allocation()
        
        if result.get('status') == 'error':
            return jsonify({'error': result.get('message', 'Failed to get allocation data')}), 400
        
        # Prepare data for export
        export_data = {
            'status': result.get('status', 'success'),
            'avg_efficiency': result.get('avg_efficiency', 0),
            'total_allocations': result.get('total_allocations', 0),
            'optimization_score': result.get('optimization_score', 0),
            'allocations': result.get('allocations', [])
        }
        
        # Generate file
        output_dir = os.path.join(os.path.dirname(__file__), '..', 'output')
        
        if format.lower() == 'pdf':
            filepath = export_to_pdf(export_data, 'resource_allocation', output_dir)
            mimetype = 'application/pdf'
        elif format.lower() == 'excel':
            filepath = export_to_excel(export_data, 'resource_allocation', output_dir)
            mimetype = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        else:
            return jsonify({'error': 'Invalid format. Use "pdf" or "excel"'}), 400
        
        return send_file(
            filepath,
            mimetype=mimetype,
            as_attachment=True,
            download_name=os.path.basename(filepath)
        )
        
    except Exception as e:
        logger.error(f"Export error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/export/dashboard-metrics/<format>')
def export_dashboard_metrics(format):
    """Export dashboard metrics as PDF or Excel"""
    try:
        # Get dashboard metrics
        metrics = data_loader.get_dashboard_metrics()
        
        # Generate file
        output_dir = os.path.join(os.path.dirname(__file__), '..', 'output')
        
        if format.lower() == 'pdf':
            filepath = export_to_pdf(metrics, 'dashboard_metrics', output_dir)
            mimetype = 'application/pdf'
        elif format.lower() == 'excel':
            filepath = export_to_excel(metrics, 'dashboard_metrics', output_dir)
            mimetype = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        else:
            return jsonify({'error': 'Invalid format. Use "pdf" or "excel"'}), 400
        
        return send_file(
            filepath,
            mimetype=mimetype,
            as_attachment=True,
            download_name=os.path.basename(filepath)
        )
        
    except Exception as e:
        logger.error(f"Export error: {e}")
        return jsonify({'error': str(e)}), 500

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