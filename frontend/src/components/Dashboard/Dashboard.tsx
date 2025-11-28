import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, 
  Users, 
  Bed, 
  TrendingUp, 
  AlertTriangle, 
  Clock, 
  Heart,
  UserCheck,
  Building2,
  Zap
} from 'lucide-react';
import MetricCard from '../../components/MetricCard/MetricCard';
import DashboardCharts from '../../components/Charts/DashboardCharts';
import { hospitalAPI, HospitalMetrics } from '../../services/api';
import './Dashboard.css';

interface DashboardMetrics {
  totalPatients: number;
  availableBeds: number;
  staffOnDuty: number;
  emergencyCases: number;
  avgWaitTime: string;
  bedOccupancy: number;
  staffUtilization: number;
  patientSatisfaction: number;
}

const Dashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);

  const [staffChartData, setStaffChartData] = useState<any[]>([]);
  const [resourceChartData, setResourceChartData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // First check if backend is available
        const healthCheck = await hospitalAPI.checkBackendHealth();
        
        if (!healthCheck.available) {
          throw new Error(healthCheck.message);
        }
        
        // Initialize system first
        await hospitalAPI.initializeSystem();
        
        // Fetch real data from Flask API
        const [metricsData, staffData, resourceData] = await Promise.all([
          hospitalAPI.getMetrics(),
          hospitalAPI.getStaffDistributionData(),
          hospitalAPI.getResourceUtilizationData()
        ]);
        
        setStaffChartData(staffData);
        setResourceChartData(resourceData);
        
        // Transform API data to dashboard metrics format
        setMetrics({
          totalPatients: metricsData.patient_count,
          availableBeds: Math.max(0, metricsData.resource_count - metricsData.patient_count),
          staffOnDuty: metricsData.staff_count,
          emergencyCases: Math.floor(metricsData.patient_count * 0.15), // Estimate emergency cases
          avgWaitTime: '18m', // This would need a separate API endpoint
          bedOccupancy: Math.min(100, Math.round(metricsData.avg_utilization)),
          staffUtilization: Math.min(100, Math.round(metricsData.avg_utilization * 1.1)),
          patientSatisfaction: 94 // This would need a separate API endpoint
        });
        
        console.log('Dashboard data loaded successfully from backend');
        
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
        const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
        setError(errorMessage);
        
        // Fallback to mock data with more realistic values
        const mockData = {
          totalPatients: 342 + Math.floor(Math.random() * 20) - 10,
          availableBeds: 28 + Math.floor(Math.random() * 10) - 5,
          staffOnDuty: 156 + Math.floor(Math.random() * 20) - 10,
          emergencyCases: 12 + Math.floor(Math.random() * 6) - 3,
          avgWaitTime: `${15 + Math.floor(Math.random() * 10)}m`,
          bedOccupancy: 85 + Math.floor(Math.random() * 10) - 5,
          staffUtilization: 92 + Math.floor(Math.random() * 8) - 4,
          patientSatisfaction: 94 + Math.floor(Math.random() * 6) - 3
        };
        
        setMetrics(mockData);

        // Mock chart data with some variation
        setStaffChartData([
          { department: 'Emergency', count: 45 + Math.floor(Math.random() * 10) - 5 },
          { department: 'ICU', count: 32 + Math.floor(Math.random() * 8) - 4 },
          { department: 'Surgery', count: 28 + Math.floor(Math.random() * 6) - 3 },
          { department: 'Cardiology', count: 25 + Math.floor(Math.random() * 8) - 4 },
          { department: 'Pediatrics', count: 26 + Math.floor(Math.random() * 6) - 3 }
        ]);

        setResourceChartData([
          { resource_type: 'Beds', utilization: 0.85 + (Math.random() * 0.1) - 0.05, available: 15, total: 100 },
          { resource_type: 'Equipment', utilization: 0.72 + (Math.random() * 0.1) - 0.05, available: 28, total: 80 },
          { resource_type: 'Rooms', utilization: 0.68 + (Math.random() * 0.1) - 0.05, available: 16, total: 50 }
        ]);
      }
      
      setIsLoading(false);
    };

    fetchData();
    
    // Set up periodic refresh every 30 seconds
    const interval = setInterval(fetchData, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const headerVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6
      }
    }
  };

  const alertVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <div className="dashboard">
      <div className="container">
        {/* Header */}
        <motion.div 
          className="dashboard__header flex-mobile-column"
          variants={headerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="dashboard__title-section">
            <h1 className="dashboard__title">
              Hospital Operations Dashboard
            </h1>
            <p className="dashboard__subtitle">
              Real-time monitoring and optimization insights
            </p>
          </div>
          
          <div className="dashboard__status">
            <div className="dashboard__status-indicator"></div>
            <div className="dashboard__status-text">
              <span className="dashboard__status-label">System Status</span>
              <span className="dashboard__status-value">Operational</span>
            </div>
          </div>
        </motion.div>

        {/* Emergency Alerts */}
        <motion.div 
          className="dashboard__alerts"
          variants={alertVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="alert alert--warning">
            <AlertTriangle size={20} />
            <div className="alert__content">
              <div className="alert__title">High Emergency Cases</div>
              <div className="alert__message">12 emergency cases in queue - Consider additional staff allocation</div>
            </div>
            <button className="alert__action">Review</button>
          </div>
        </motion.div>

        {/* Main Metrics Grid */}
        <motion.div 
          className="dashboard__metrics grid-responsive"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <MetricCard
            title="Total Patients"
            value={isLoading ? 0 : metrics?.totalPatients || 0}
            subtitle="Currently admitted"
            icon={<Users size={24} />}
            color="primary"
            trend={{ value: 8, direction: 'up' }}
            isLoading={isLoading}
          />
          
          <MetricCard
            title="Available Beds"
            value={isLoading ? 0 : metrics?.availableBeds || 0}
            subtitle="Ready for admission"
            icon={<Bed size={24} />}
            color="secondary"
            trend={{ value: 3, direction: 'down' }}
            isLoading={isLoading}
          />
          
          <MetricCard
            title="Staff on Duty"
            value={isLoading ? 0 : metrics?.staffOnDuty || 0}
            subtitle="Active healthcare workers"
            icon={<UserCheck size={24} />}
            color="primary"
            trend={{ value: 5, direction: 'up' }}
            isLoading={isLoading}
          />
          
          <MetricCard
            title="Emergency Cases"
            value={isLoading ? 0 : metrics?.emergencyCases || 0}
            subtitle="Requiring immediate attention"
            icon={<AlertTriangle size={24} />}
            color="emergency"
            trend={{ value: 12, direction: 'up' }}
            isLoading={isLoading}
          />
          
          <MetricCard
            title="Average Wait Time"
            value={isLoading ? '0m' : metrics?.avgWaitTime || '0m'}
            subtitle="From admission to treatment"
            icon={<Clock size={24} />}
            color="warning"
            trend={{ value: 15, direction: 'down' }}
            isLoading={isLoading}
          />
          
          <MetricCard
            title="Bed Occupancy"
            value={isLoading ? '0%' : `${metrics?.bedOccupancy || 0}%`}
            subtitle="Current utilization rate"
            icon={<Building2 size={24} />}
            color="primary"
            trend={{ value: 2, direction: 'up' }}
            isLoading={isLoading}
          />
          
          <MetricCard
            title="Staff Utilization"
            value={isLoading ? '0%' : `${metrics?.staffUtilization || 0}%`}
            subtitle="Workforce efficiency"
            icon={<Zap size={24} />}
            color="secondary"
            trend={{ value: 7, direction: 'up' }}
            isLoading={isLoading}
          />
          
          <MetricCard
            title="Patient Satisfaction"
            value={isLoading ? '0%' : `${metrics?.patientSatisfaction || 0}%`}
            subtitle="Overall rating this month"
            icon={<Heart size={24} />}
            color="success"
            trend={{ value: 3, direction: 'up' }}
            isLoading={isLoading}
          />
        </motion.div>

        {/* Interactive Charts Section */}
        {(staffChartData.length > 0 || resourceChartData.length > 0) && (
          <DashboardCharts
            staffData={staffChartData}
            resourceData={resourceChartData}
            isLoading={isLoading}
          />
        )}

        {/* Error Display */}
        {error && (
          <motion.div 
            className="dashboard__error"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="error-card">
              <AlertTriangle size={24} className="error-icon" />
              <div className="error-content">
                <h3>Connection Issue</h3>
                <p>{error}</p>
                <p className="error-suggestion">
                  Make sure the Flask backend is running at <code>http://localhost:5000</code>
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Quick Actions */}
        <motion.div 
          className="dashboard__actions"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.5 }}
        >
          <h2 className="dashboard__section-title">Quick Actions</h2>
            <div className="dashboard__action-grid grid-responsive">
            <motion.button 
              className="action-card action-card--primary"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <TrendingUp size={24} />
              <span>Generate Forecast</span>
            </motion.button>
            
            <motion.button 
              className="action-card action-card--secondary"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <Users size={24} />
              <span>Optimize Staffing</span>
            </motion.button>
            
            <motion.button 
              className="action-card action-card--warning"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <Building2 size={24} />
              <span>Allocate Resources</span>
            </motion.button>
            
            <motion.button 
              className="action-card action-card--success"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <Activity size={24} />
              <span>View Analytics</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div 
          className="dashboard__activity"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.5 }}
        >
          <h2 className="dashboard__section-title">Recent Activity</h2>
          <div className="activity-list">
            <div className="activity-item">
              <div className="activity-item__icon activity-item__icon--success">
                <UserCheck size={16} />
              </div>
              <div className="activity-item__content">
                <div className="activity-item__title">Staff schedule optimized</div>
                <div className="activity-item__time">2 minutes ago</div>
              </div>
            </div>
            
            <div className="activity-item">
              <div className="activity-item__icon activity-item__icon--warning">
                <AlertTriangle size={16} />
              </div>
              <div className="activity-item__content">
                <div className="activity-item__title">Emergency case admitted to ICU</div>
                <div className="activity-item__time">5 minutes ago</div>
              </div>
            </div>
            
            <div className="activity-item">
              <div className="activity-item__icon activity-item__icon--primary">
                <TrendingUp size={16} />
              </div>
              <div className="activity-item__content">
                <div className="activity-item__title">Demand forecast updated</div>
                <div className="activity-item__time">12 minutes ago</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;