# Hospital Optimization System - CSV Version

## 🎯 Overview

This is a simplified version of the Hospital Optimization System that works with CSV data files instead of requiring Apache Spark. It provides the same optimization capabilities and web interface while being easier to set up and run.

## ✨ Key Features

- **CSV-Based Data**: Works with standard CSV files instead of Spark DataFrames
- **Data Generation**: Automated generation of realistic hospital data
- **Web Dashboard**: Complete web interface with all optimization features
- **No Spark Required**: Runs with just Python and Flask
- **Quick Setup**: Get started in minutes

## 🚀 Quick Start

### 1. Generate Hospital Data
```bash
# Generate sample CSV data
python generate_data.py
```

This creates:
- `data/csv/departments.csv` - Hospital departments (10 records)
- `data/csv/staff.csv` - Medical staff (200 records)
- `data/csv/patients.csv` - Patient records (500 records)
- `data/csv/resources.csv` - Medical equipment (150 records)
- `data/csv/schedules.csv` - Staff schedules (6,500+ records)
- `data/csv/patient_flow.csv` - Patient flow data (3,000+ records)  
- `data/csv/requirements.csv` - Staffing requirements (2,400 records)
- `data/csv/performance_metrics.csv` - Performance metrics (3,650 records)

**Total: 16,600+ records across 8 data tables**

### 2. Launch Web Application
```bash
# Start the Flask server
cd webapp
python app_csv.py
```

### 3. Access the System
- **Web Dashboard**: http://localhost:5000
- **Data Status**: http://localhost:5000/data-status

## 📊 Generated Data Details

### Hospital Departments (10 records)
- Emergency, Cardiology, Neurology, Orthopedics, Pediatrics
- ICU, Surgery, Oncology, Radiology, Laboratory
- Each with capacity, budget, and head doctor information

### Medical Staff (200 records)
- Doctors, Nurses, Surgeons, Specialists, Technicians
- Realistic salaries ($40K-$200K), experience (1-30 years)
- Performance ratings, shift preferences, specializations

### Patients (500 records)
- Diverse age groups (1-95 years), medical conditions
- Priority levels (Low, Medium, High, Critical)
- Insurance types, treatment costs, room assignments

### Medical Resources (150 records)
- Ventilators, MRI Machines, CT Scanners, X-Ray equipment
- Purchase costs ($10K-$2M), maintenance schedules
- Utilization rates, warranty information

### Staff Schedules (6,500+ records)
- 30-day schedule coverage for all departments
- Morning, Evening, Night, and Weekend shifts
- Overtime tracking, performance scores

### Patient Flow (3,000+ records)
- Patient journeys through departments
- Transfer times, wait periods, complications
- Transport methods, staff involvement

### Staffing Requirements (2,400 records)
- 60-day forward planning for all departments
- Minimum experience requirements, preferred roles
- Budget allocations, special certifications

### Performance Metrics (3,650 records)
- Daily metrics for past year (365 days × 10 departments)
- Patient satisfaction scores, wait times, occupancy rates
- Financial performance, quality indicators

## 🖥️ Web Interface Features

### Dashboard
- Real-time metrics display
- Staff distribution charts
- Resource utilization visualization
- Performance indicators

### Staff Scheduling
- Optimization algorithm simulation
- Schedule conflict detection
- Cost optimization results

### Resource Allocation
- Equipment redistribution recommendations
- Utilization improvement suggestions
- Cost savings calculations

### Patient Flow Analysis
- Department transfer patterns
- Wait time analysis
- Bottleneck identification

### Data Management
- CSV file status monitoring
- Data regeneration capabilities
- File statistics and summaries

## 🔧 Technical Architecture

### Data Layer
- **CSV Files**: Standard comma-separated values format
- **Pandas**: Data manipulation and analysis
- **Data Loader**: Caching and optimization layer

### Web Layer
- **Flask**: Python web framework
- **Bootstrap 5**: Responsive UI components
- **Chart.js**: Interactive data visualizations
- **jQuery**: Frontend interactions

### Optimization Layer
- **Simulated Algorithms**: Genetic algorithm simulation
- **Resource Optimization**: Simulated annealing results
- **Performance Metrics**: Statistical analysis

## 📁 File Structure

```
Hospital-Optimization/
├── generate_data.py              # Data generation script
├── webapp/
│   ├── app_csv.py               # CSV-based Flask application
│   └── templates/               # Web interface templates
├── src/
│   └── csv_data_loader.py       # CSV data management
├── data/
│   └── csv/                     # Generated CSV files
└── docs/
    └── CSV_GUIDE.md            # This guide
```

## 🚀 Usage Examples

### Generate New Data
```bash
# Generate fresh hospital data
python generate_data.py

# Data will be saved to data/csv/
```

### Start Web Application
```bash
# Launch the server
cd webapp
python app_csv.py

# Access at http://localhost:5000
```

### API Endpoints
```javascript
// Get system status
fetch('/api/status')

// Get dashboard metrics
fetch('/api/metrics')

// Run staff optimization
fetch('/api/optimize/staff', {method: 'POST'})

// Run resource optimization  
fetch('/api/optimize/resources', {method: 'POST'})

// Generate new data
fetch('/api/generate-data', {method: 'POST'})
```

## 🔄 Data Regeneration

The system includes automatic data regeneration capabilities:

1. **Web Interface**: Use the "Generate Sample Data" button
2. **API**: Call `/api/generate-data` endpoint
3. **Command Line**: Run `python generate_data.py`

Each regeneration creates fresh, randomized data while maintaining realistic relationships and constraints.

## 📈 Performance

### Data Generation Performance
- **Speed**: ~2-3 seconds for full dataset
- **Memory**: ~50MB peak usage
- **Storage**: ~15MB total CSV files

### Web Application Performance
- **Startup**: <1 second
- **Data Loading**: <500ms for all CSV files
- **Optimization**: <200ms per request (simulated)

## 🛠️ Customization

### Modify Data Generation
Edit `generate_data.py` to customize:
- Record counts (staff, patients, etc.)
- Data ranges (salaries, ages, costs)
- Department types and specializations
- Time periods for schedules and metrics

### Extend Web Interface
Modify `webapp/app_csv.py` to add:
- New API endpoints
- Additional optimization algorithms
- Custom visualization components
- Enhanced data analysis features

## 🔍 Data Quality

The generated data includes:
- **Realistic Relationships**: Patients assigned to appropriate departments
- **Temporal Consistency**: Schedules aligned with staffing requirements
- **Statistical Validity**: Normal distributions for metrics
- **Business Logic**: Constraints like budget limits and capacity restrictions

## 🚀 Next Steps

1. **Explore the Dashboard**: Review generated metrics and visualizations
2. **Run Optimizations**: Test staff scheduling and resource allocation
3. **Analyze Data**: Use the CSV files for custom analysis
4. **Customize System**: Modify data generation or web interface
5. **Scale Up**: Consider moving to the full Spark version for larger datasets

## 💡 Tips

- **Data Freshness**: Regenerate data periodically for varied testing
- **Performance**: CSV loading is cached for improved response times
- **Customization**: Modify constants in `generate_data.py` for different scenarios
- **Analysis**: Use Excel or other tools to analyze the generated CSV files directly

---

**Ready to optimize your hospital operations with realistic data and powerful web tools!** 🏥✨