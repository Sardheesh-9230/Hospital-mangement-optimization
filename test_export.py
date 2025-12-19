"""
Quick test script to verify PDF and Excel export functionality
"""

import sys
import os

# Add src to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

from report_exporter import export_to_pdf, export_to_excel

# Test data
test_schedule_data = {
    'status': 'success',
    'fitness_score': 850.5,
    'coverage_rate': 0.95,
    'cost_efficiency': 0.88,
    'staff_utilization': 0.85,
    'schedule': [
        {'staff_name': 'Dr. Smith', 'department': 'Emergency', 'shift': '2024-12-18 Morning'},
        {'staff_name': 'Nurse Johnson', 'department': 'ICU', 'shift': '2024-12-18 Evening'},
        {'staff_name': 'Dr. Williams', 'department': 'Surgery', 'shift': '2024-12-18 Night'},
    ]
}

test_resource_data = {
    'status': 'success',
    'avg_efficiency': 0.82,
    'total_allocations': 15,
    'optimization_score': 87.5,
    'allocations': [
        {'resource_name': 'MRI Machine', 'resource_type': 'Equipment', 'department': 'Radiology', 'utilization': 0.85},
        {'resource_name': 'CT Scanner', 'resource_type': 'Equipment', 'department': 'Radiology', 'utilization': 0.92},
        {'resource_name': 'Ultrasound', 'resource_type': 'Equipment', 'department': 'Emergency', 'utilization': 0.78},
    ]
}

test_dashboard_data = {
    'departments': {'total': 8, 'active': 8},
    'staff': {'total': 150, 'active': 142},
    'patients': {'total': 320, 'current_load': 0.75},
    'resources': {'total': 85, 'available': 68},
    'utilization': {'average': 0.78},
    'efficiency': {'overall': 0.85}
}

def test_exports():
    """Test PDF and Excel export functionality"""
    print("🧪 Testing Report Export Functionality")
    print("=" * 60)
    
    output_dir = os.path.join(os.path.dirname(__file__), 'output', 'test')
    
    try:
        # Test Staff Schedule PDF
        print("\n📄 Testing Staff Schedule PDF export...")
        pdf_path = export_to_pdf(test_schedule_data, 'staff_schedule', output_dir)
        print(f"✅ PDF generated: {pdf_path}")
        
        # Test Staff Schedule Excel
        print("\n📊 Testing Staff Schedule Excel export...")
        excel_path = export_to_excel(test_schedule_data, 'staff_schedule', output_dir)
        print(f"✅ Excel generated: {excel_path}")
        
        # Test Resource Allocation PDF
        print("\n📄 Testing Resource Allocation PDF export...")
        pdf_path = export_to_pdf(test_resource_data, 'resource_allocation', output_dir)
        print(f"✅ PDF generated: {pdf_path}")
        
        # Test Resource Allocation Excel
        print("\n📊 Testing Resource Allocation Excel export...")
        excel_path = export_to_excel(test_resource_data, 'resource_allocation', output_dir)
        print(f"✅ Excel generated: {excel_path}")
        
        # Test Dashboard Metrics PDF
        print("\n📄 Testing Dashboard Metrics PDF export...")
        pdf_path = export_to_pdf(test_dashboard_data, 'dashboard_metrics', output_dir)
        print(f"✅ PDF generated: {pdf_path}")
        
        # Test Dashboard Metrics Excel
        print("\n📊 Testing Dashboard Metrics Excel export...")
        excel_path = export_to_excel(test_dashboard_data, 'dashboard_metrics', output_dir)
        print(f"✅ Excel generated: {excel_path}")
        
        print("\n" + "=" * 60)
        print("✅ All export tests passed successfully!")
        print(f"📁 Test files saved to: {output_dir}")
        
    except Exception as e:
        print(f"\n❌ Error during testing: {e}")
        import traceback
        traceback.print_exc()
        return False
    
    return True

if __name__ == '__main__':
    success = test_exports()
    sys.exit(0 if success else 1)
