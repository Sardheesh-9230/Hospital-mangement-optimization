# Hospital Optimization System - Web Interface

This Flask web application provides a comprehensive user interface for the Hospital Optimization System, built with PySpark for distributed data processing and optimization.

## Features

- **Dashboard**: Real-time overview of hospital operations and optimization results
- **Staff Scheduling**: Genetic algorithm-based staff scheduling optimization
- **Resource Allocation**: Simulated annealing for optimal resource distribution
- **Patient Flow**: Patient flow analysis and bottleneck identification
- **Demand Forecasting**: Machine learning-based demand prediction
- **Settings**: Comprehensive system configuration

## Quick Start

1. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the Flask Application**:
   ```bash
   cd webapp
   python app.py
   ```

3. **Open in Browser**:
   Navigate to `http://localhost:5000`

## Application Structure

```
webapp/
├── app.py                 # Main Flask application
├── templates/             # HTML templates
│   ├── base.html         # Base template with navigation
│   ├── index.html        # Landing page
│   ├── dashboard.html    # Main dashboard
│   ├── staff_scheduling.html
│   ├── resource_allocation.html
│   ├── patient_flow.html
│   ├── demand_forecast.html
│   └── settings.html
└── static/               # Static assets
    ├── css/
    │   └── style.css     # Custom styles
    └── js/
        └── main.js       # JavaScript utilities
```

## Key Components

### 1. Dashboard (`/dashboard`)
- Real-time system status
- Key performance metrics
- Interactive charts and visualizations
- Quick optimization controls

### 2. Staff Scheduling (`/staff-scheduling`)
- Genetic algorithm configuration
- Schedule optimization
- Conflict detection and resolution
- Export capabilities

### 3. Resource Allocation (`/resource-allocation`)
- Simulated annealing parameters
- Resource utilization tracking
- Efficiency optimization
- Department-wise allocation

### 4. Patient Flow (`/patient-flow`)
- Flow visualization (Sankey diagrams)
- Queue management
- Bottleneck identification
- Wait time optimization

### 5. Demand Forecasting (`/demand-forecast`)
- ML model configuration
- Demand predictions
- Seasonal analysis
- Capacity planning

## API Endpoints

The Flask app provides RESTful API endpoints:

- `GET /api/status` - System status
- `GET /api/metrics` - Current metrics
- `POST /api/optimize/staff` - Staff optimization
- `POST /api/optimize/resources` - Resource optimization
- `GET /api/charts/*` - Chart data
- And many more...

## Technologies Used

- **Backend**: Flask, PySpark
- **Frontend**: Bootstrap 5, jQuery, Plotly.js
- **Charts**: Plotly.js for interactive visualizations
- **Styling**: Bootstrap 5 + custom CSS
- **Icons**: Font Awesome

## Configuration

The system can be configured through:
1. The Settings page in the web interface
2. Configuration files in the `config/` directory
3. Environment variables

## Development

To run in development mode:

```bash
export FLASK_ENV=development
export FLASK_DEBUG=1
python app.py
```

## Production Deployment

For production deployment, consider using:
- **WSGI Server**: Gunicorn or uWSGI
- **Reverse Proxy**: Nginx
- **Process Manager**: Supervisor
- **Database**: PostgreSQL or similar for persistent storage

Example Gunicorn command:
```bash
gunicorn -w 4 -b 0.0.0.0:8000 app:app
```

## Notes

- The system requires Java 8+ for PySpark
- Sample data generation is included for testing
- All charts are responsive and interactive
- The interface supports real-time updates
- Export functionality available for all optimization results

## Support

For issues or questions, please refer to the main project documentation or create an issue in the repository.