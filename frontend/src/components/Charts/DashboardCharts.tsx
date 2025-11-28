import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import './DashboardCharts.css';

interface StaffDistributionData {
  department: string;
  count: number;
  percentage?: number;
}

interface ResourceUtilizationData {
  resource_type: string;
  utilization: number;
  available: number;
  total: number;
}

interface DashboardChartsProps {
  staffData: StaffDistributionData[];
  resourceData: ResourceUtilizationData[];
  isLoading?: boolean;
}

const DashboardCharts: React.FC<DashboardChartsProps> = ({ 
  staffData, 
  resourceData, 
  isLoading = false 
}) => {
  // Hospital color palette
  const STAFF_COLORS = [
    '#2E86C1', // Primary blue
    '#28B463', // Secondary green
    '#F39C12', // Warning orange
    '#E74C3C', // Emergency red
    '#8E44AD', // Purple
    '#17A2B8', // Info cyan
    '#FD7E14', // Orange
    '#6C757D'  // Gray
  ];

  const RESOURCE_COLORS = [
    '#28B463', // Green for beds
    '#2E86C1', // Blue for equipment
    '#F39C12', // Orange for rooms
    '#E74C3C'  // Red for critical resources
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <motion.div
          className="dashboard-chart-tooltip"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          <div className="dashboard-chart-tooltip__header">
            <strong>{label}</strong>
          </div>
          <div className="dashboard-chart-tooltip__content">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="dashboard-chart-tooltip__item">
                <div 
                  className="dashboard-chart-tooltip__color" 
                  style={{ backgroundColor: entry.color }}
                />
                <span className="dashboard-chart-tooltip__label">{entry.name}:</span>
                <span className="dashboard-chart-tooltip__value">
                  {typeof entry.value === 'number' && entry.name?.includes('utilization') 
                    ? `${(entry.value * 100).toFixed(1)}%` 
                    : entry.value
                  }
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      );
    }
    return null;
  };

  const PieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <motion.div
          className="dashboard-chart-tooltip"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          <div className="dashboard-chart-tooltip__header">
            <strong>{data.department}</strong>
          </div>
          <div className="dashboard-chart-tooltip__content">
            <div className="dashboard-chart-tooltip__item">
              <div 
                className="dashboard-chart-tooltip__color" 
                style={{ backgroundColor: payload[0].color }}
              />
              <span className="dashboard-chart-tooltip__label">Staff Count:</span>
              <span className="dashboard-chart-tooltip__value">{data.count}</span>
            </div>
            {data.percentage && (
              <div className="dashboard-chart-tooltip__item">
                <span className="dashboard-chart-tooltip__label">Percentage:</span>
                <span className="dashboard-chart-tooltip__value">{data.percentage.toFixed(1)}%</span>
              </div>
            )}
          </div>
        </motion.div>
      );
    }
    return null;
  };

  // Calculate percentages for pie chart
  const staffDataWithPercentages = React.useMemo(() => {
    const total = staffData.reduce((sum, item) => sum + item.count, 0);
    return staffData.map(item => ({
      ...item,
      percentage: total > 0 ? (item.count / total) * 100 : 0
    }));
  }, [staffData]);

  // Transform resource data for better visualization
  const resourceDataForChart = React.useMemo(() => {
    return resourceData.map(item => ({
      ...item,
      utilization_percentage: item.utilization * 100,
      available_percentage: ((item.total - (item.utilization * item.total)) / item.total) * 100
    }));
  }, [resourceData]);

  if (isLoading) {
    return (
      <div className="dashboard-charts dashboard-charts--loading">
        <div className="dashboard-charts__loading">
          <div className="loading-spinner"></div>
          <p>Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="dashboard-charts"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 0.5 }}
    >
      <h2 className="dashboard-charts__title">Analytics Overview</h2>
      <div className="dashboard-charts__grid">
        
        {/* Staff Distribution Pie Chart */}
        <motion.div 
          className="dashboard-chart-container"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.9, duration: 0.5 }}
        >
          <h3 className="dashboard-chart-title">Staff Distribution</h3>
          <div className="dashboard-chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={staffDataWithPercentages}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ department, percentage }: any) => 
                    percentage > 5 ? `${department} (${percentage.toFixed(1)}%)` : ''
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                  animationBegin={0}
                  animationDuration={1000}
                >
                  {staffDataWithPercentages.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={STAFF_COLORS[index % STAFF_COLORS.length]} 
                    />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="dashboard-chart-summary">
            <div className="chart-summary-item">
              <span className="chart-summary-label">Total Staff:</span>
              <span className="chart-summary-value">
                {staffData.reduce((sum, item) => sum + item.count, 0)}
              </span>
            </div>
            <div className="chart-summary-item">
              <span className="chart-summary-label">Departments:</span>
              <span className="chart-summary-value">{staffData.length}</span>
            </div>
          </div>
        </motion.div>

        {/* Resource Utilization Bar Chart */}
        <motion.div 
          className="dashboard-chart-container"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.0, duration: 0.5 }}
        >
          <h3 className="dashboard-chart-title">Resource Utilization</h3>
          <div className="dashboard-chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={resourceDataForChart}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#ECF0F1" />
                <XAxis 
                  dataKey="resource_type" 
                  stroke="#5D6D7E"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#5D6D7E" 
                  fontSize={12}
                  domain={[0, 100]}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar
                  dataKey="utilization_percentage"
                  name="Utilization Rate"
                  fill="#28B463"
                  radius={[4, 4, 0, 0]}
                  animationBegin={0}
                  animationDuration={1000}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="dashboard-chart-summary">
            <div className="chart-summary-item">
              <span className="chart-summary-label">Avg Utilization:</span>
              <span className="chart-summary-value">
                {resourceData.length > 0 
                  ? `${(resourceData.reduce((sum, item) => sum + item.utilization, 0) / resourceData.length * 100).toFixed(1)}%`
                  : '0%'
                }
              </span>
            </div>
            <div className="chart-summary-item">
              <span className="chart-summary-label">Resources:</span>
              <span className="chart-summary-value">{resourceData.length}</span>
            </div>
          </div>
        </motion.div>

      </div>
    </motion.div>
  );
};

export default DashboardCharts;