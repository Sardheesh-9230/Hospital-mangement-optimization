# Spark UI Integration Guide

## Overview

The Hospital Optimization System includes comprehensive Apache Spark UI integration for monitoring and debugging optimization processes. This guide explains how to access and use the Spark UI effectively.

## Quick Access

### Through Web Dashboard
1. Open the Hospital Optimization web dashboard at http://localhost:5000
2. Click the "Spark UI" link in the navigation bar
3. The system will either redirect to the Spark UI or show status information

### Direct Access
- Visit http://localhost:4040 directly when the Spark session is active
- The Spark UI is automatically enabled when the Flask application starts

### API Access
- Use the `/api/spark-ui` endpoint to programmatically check Spark UI status
- Returns JSON with availability status and connection information

## Spark UI Features for Hospital Optimization

### 1. Jobs Tab - Optimization Monitoring
- **Staff Scheduling Jobs**: Monitor genetic algorithm iterations
- **Resource Allocation Jobs**: Track simulated annealing progress
- **Data Processing Jobs**: View hospital data ingestion and transformation
- **ML Training Jobs**: Monitor demand forecasting model training

Key metrics to watch:
- Job duration and completion status
- Number of tasks and stages
- Data shuffle and serialization time

### 2. Stages Tab - Detailed Execution
- View stage-level execution details
- Monitor task distribution across executors
- Identify bottlenecks in optimization algorithms
- Track data skew and partition imbalances

### 3. Storage Tab - Data Caching
- Monitor cached hospital datasets (staff, patients, resources)
- Check memory usage for frequently accessed data
- Verify that optimization data is properly cached
- Monitor RDD and DataFrame storage levels

### 4. Environment Tab - Configuration
- Review Spark configuration settings
- Check Java and system properties
- Verify optimization-specific configurations
- Monitor resource allocation settings

### 5. Executors Tab - Resource Utilization
- Monitor CPU and memory usage
- Track garbage collection performance
- Check executor status and failures
- Monitor network and disk I/O

### 6. SQL Tab - Query Performance
- Examine SQL query execution plans
- Monitor hospital data queries and joins
- Track optimization data transformations
- Identify slow-performing operations

## Configuration Details

### Spark UI Settings (config/spark.conf)
```properties
# Basic UI Configuration
spark.ui.enabled=true
spark.ui.port=4040
spark.ui.killEnabled=true

# Retention Settings (for larger datasets)
spark.ui.retainedJobs=1000
spark.ui.retainedStages=1000
spark.ui.retainedTasks=100000

# Event Logging
spark.eventLog.enabled=true
spark.eventLog.dir=logs/spark-events
spark.eventLog.compress=true

# Additional Monitoring
spark.ui.prometheus.enabled=true
spark.ui.timeline.enabled=true
```

### Flask Integration
The Flask application automatically:
- Checks Spark UI availability on startup
- Provides API endpoints for status checking
- Displays Spark UI status in the dashboard
- Handles redirects to the Spark UI

## Best Practices

### 1. Monitoring Optimization Jobs
- Check the Jobs tab during long-running optimizations
- Monitor stage progress for genetic algorithm iterations
- Watch for failed tasks that might indicate data issues

### 2. Performance Optimization
- Use the SQL tab to optimize hospital data queries
- Monitor the Storage tab to ensure effective caching
- Check the Executors tab for resource bottlenecks

### 3. Debugging Issues
- Review failed jobs in the Jobs tab
- Check executor logs for detailed error messages
- Monitor memory usage to prevent out-of-memory errors
- Verify data partitioning in the Storage tab

### 4. Resource Management
- Monitor memory usage in the Executors tab
- Check for garbage collection issues
- Verify that resources are properly allocated
- Monitor disk usage for large datasets

## Troubleshooting

### Spark UI Not Available
1. Check if Spark session is initialized
2. Verify port 4040 is not blocked
3. Check `spark.ui.enabled=true` in configuration
4. Review Flask application logs for errors

### Performance Issues
1. Monitor the Executors tab for resource constraints
2. Check the Storage tab for memory pressure
3. Review the SQL tab for slow queries
4. Examine the Jobs tab for task failures

### Connection Issues
1. Verify Flask application is running
2. Check that Spark is properly initialized
3. Ensure firewall allows port 4040
4. Review network connectivity

## Advanced Features

### Event Logging
- Events are logged to `logs/spark-events/`
- Use Spark History Server for offline analysis
- Enable compression to reduce log size

### Prometheus Integration
- Metrics available at `/metrics` endpoint
- Integration with monitoring systems
- Custom hospital optimization metrics

### Timeline View
- Visual representation of job execution
- Identify performance bottlenecks
- Track resource utilization over time

## API Integration

### Status Check
```javascript
fetch('/api/spark-ui')
  .then(response => response.json())
  .then(data => {
    console.log('Spark UI Status:', data.available);
    console.log('Spark UI URL:', data.url);
  });
```

### Programmatic Access
```python
import requests

# Check Spark UI status
response = requests.get('http://localhost:5000/api/spark-ui')
spark_info = response.json()

if spark_info['available']:
    print(f"Spark UI available at: {spark_info['url']}")
else:
    print("Spark UI is not available")
```

## Support

For issues with Spark UI integration:
1. Check the Flask application logs
2. Verify Spark configuration settings
3. Review system resource availability
4. Consult the main project README for setup instructions