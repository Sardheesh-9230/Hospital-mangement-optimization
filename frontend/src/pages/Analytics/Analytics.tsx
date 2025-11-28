import React, { useState, useEffect, useCallback } from 'react';
import { 
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  Activity,
  Clock,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Download,
  Filter,
  FileText,
  PieChart,
  LineChart,
  Eye,
  Share
} from 'lucide-react';
import './Analytics.css';

// Chart Components
const LineChartComponent: React.FC<{ data: any[] }> = ({ data }) => {
  const maxValue = Math.max(...data.map(d => Math.max(d.admissions || 0, d.discharges || 0)));
  
  return (
    <div className="line-chart-container">
      <svg width="100%" height="200" viewBox="0 0 400 200">
        <defs>
          <linearGradient id="admissionGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#007bff" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#007bff" stopOpacity="0" />
          </linearGradient>
        </defs>
        
        {/* Grid lines */}
        {[0, 1, 2, 3, 4].map(i => (
          <line key={i} x1="0" y1={40 + i * 32} x2="400" y2={40 + i * 32} stroke="#e0e0e0" strokeWidth="1" />
        ))}
        
        {/* Admission line */}
        <polyline
          points={data.map((d, i) => 
            `${(i / (data.length - 1)) * 380 + 10},${180 - (d.admissions / maxValue) * 140}`
          ).join(' ')}
          fill="none"
          stroke="#007bff"
          strokeWidth="3"
        />
        
        {/* Discharge line */}
        <polyline
          points={data.map((d, i) => 
            `${(i / (data.length - 1)) * 380 + 10},${180 - (d.discharges / maxValue) * 140}`
          ).join(' ')}
          fill="none"
          stroke="#28a745"
          strokeWidth="3"
        />
        
        {/* Data points */}
        {data.map((d, i) => (
          <g key={i}>
            <circle
              cx={(i / (data.length - 1)) * 380 + 10}
              cy={180 - (d.admissions / maxValue) * 140}
              r="4"
              fill="#007bff"
            />
            <circle
              cx={(i / (data.length - 1)) * 380 + 10}
              cy={180 - (d.discharges / maxValue) * 140}
              r="4"
              fill="#28a745"
            />
          </g>
        ))}
      </svg>
      <div className="chart-legend">
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#007bff' }}></div>
          <span>Admissions</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#28a745' }}></div>
          <span>Discharges</span>
        </div>
      </div>
    </div>
  );
};

const BarChartComponent: React.FC<{ data: any[] }> = ({ data }) => {
  const maxValue = Math.max(...data.map(d => d.utilization || 0));
  
  return (
    <div className="bar-chart-container">
      <svg width="100%" height="200" viewBox="0 0 400 200">
        {data.map((d, i) => {
          const barHeight = (d.utilization / maxValue) * 140;
          const x = (i * 60) + 20;
          
          return (
            <g key={i}>
              <rect
                x={x}
                y={180 - barHeight}
                width="40"
                height={barHeight}
                fill={d.utilization > 80 ? '#dc3545' : '#007bff'}
                rx="4"
              />
              <text
                x={x + 20}
                y={195}
                textAnchor="middle"
                fontSize="10"
                fill="#666"
              >
                {d.department.substring(0, 4)}
              </text>
              <text
                x={x + 20}
                y={175 - barHeight}
                textAnchor="middle"
                fontSize="12"
                fill="#333"
                fontWeight="bold"
              >
                {d.utilization}%
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const PieChartComponent: React.FC<{ data: any[] }> = ({ data }) => {
  const total = data.reduce((sum, d) => sum + d.revenue, 0);
  let cumulativeAngle = 0;
  
  const colors = ['#007bff', '#28a745', '#ffc107', '#dc3545', '#6f42c1'];
  
  return (
    <div className="pie-chart-container">
      <svg width="200" height="200" viewBox="0 0 200 200">
        {data.map((d, i) => {
          const percentage = d.revenue / total;
          const angle = percentage * 360;
          const startAngle = cumulativeAngle;
          const endAngle = cumulativeAngle + angle;
          
          const startX = 100 + 80 * Math.cos((startAngle - 90) * Math.PI / 180);
          const startY = 100 + 80 * Math.sin((startAngle - 90) * Math.PI / 180);
          const endX = 100 + 80 * Math.cos((endAngle - 90) * Math.PI / 180);
          const endY = 100 + 80 * Math.sin((endAngle - 90) * Math.PI / 180);
          
          const largeArcFlag = angle > 180 ? 1 : 0;
          
          const pathData = [
            `M 100 100`,
            `L ${startX} ${startY}`,
            `A 80 80 0 ${largeArcFlag} 1 ${endX} ${endY}`,
            'Z'
          ].join(' ');
          
          cumulativeAngle += angle;
          
          return (
            <path
              key={i}
              d={pathData}
              fill={colors[i % colors.length]}
              stroke="white"
              strokeWidth="2"
            />
          );
        })}
      </svg>
      <div className="pie-chart-legend">
        {data.map((d, i) => (
          <div key={i} className="legend-item">
            <div className="legend-color" style={{ backgroundColor: colors[i % colors.length] }}></div>
            <span>{d.service}: ${(d.revenue / 1000)}K</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Report Components
const ReportCard: React.FC<{ title: string; data: any; onView: () => void; onDownload: () => void }> = ({ 
  title, data, onView, onDownload 
}) => (
  <div className="report-card">
    <div className="report-header">
      <h3>{title}</h3>
      <div className="report-actions">
        <button className="report-btn" onClick={onView}>
          <Eye size={16} />
          View
        </button>
        <button className="report-btn" onClick={onDownload}>
          <Download size={16} />
          Export
        </button>
      </div>
    </div>
    <div className="report-summary">
      <div className="report-stat">
        <span className="stat-label">Records</span>
        <span className="stat-value">{data.records || 0}</span>
      </div>
      <div className="report-stat">
        <span className="stat-label">Period</span>
        <span className="stat-value">{data.period || 'N/A'}</span>
      </div>
      <div className="report-stat">
        <span className="stat-label">Status</span>
        <span className={`stat-value ${data.status?.toLowerCase()}`}>{data.status || 'Ready'}</span>
      </div>
    </div>
  </div>
);

interface MetricCard {
  id: string;
  title: string;
  value: string;
  change: number;
  trend: 'up' | 'down' | 'neutral';
  icon: React.ReactNode;
}

interface ChartData {
  id: string;
  title: string;
  type: 'line' | 'bar' | 'pie';
  data: any[];
  timeframe: string;
}

const Analytics: React.FC = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>('7d');
  const [metrics, setMetrics] = useState<MetricCard[]>([]);
  const [charts, setCharts] = useState<ChartData[]>([]);

  const loadAnalyticsData = useCallback(async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/analytics?timeframe=${selectedTimeframe}`);
      if (response.ok) {
        const data = await response.json();
        setMetrics(data.metrics || generateSampleMetrics());
        setCharts(data.charts || generateSampleCharts());
      } else {
        setMetrics(generateSampleMetrics());
        setCharts(generateSampleCharts());
      }
    } catch (error) {
      console.error('Failed to load analytics:', error);
      setMetrics(generateSampleMetrics());
      setCharts(generateSampleCharts());
    }
  }, [selectedTimeframe]);

  useEffect(() => {
    loadAnalyticsData();
  }, [loadAnalyticsData]);



  const generateSampleMetrics = (): MetricCard[] => [
    {
      id: 'total-patients',
      title: 'Total Patients',
      value: '1,247',
      change: 12.5,
      trend: 'up',
      icon: <Users size={24} />
    },
    {
      id: 'avg-wait-time',
      title: 'Avg Wait Time',
      value: '18 min',
      change: -8.2,
      trend: 'down',
      icon: <Clock size={24} />
    },
    {
      id: 'bed-occupancy',
      title: 'Bed Occupancy',
      value: '87%',
      change: 3.1,
      trend: 'up',
      icon: <Activity size={24} />
    },
    {
      id: 'revenue',
      title: 'Revenue',
      value: '$2.4M',
      change: 15.7,
      trend: 'up',
      icon: <DollarSign size={24} />
    },
    {
      id: 'patient-satisfaction',
      title: 'Satisfaction',
      value: '4.6/5',
      change: 2.3,
      trend: 'up',
      icon: <CheckCircle size={24} />
    },
    {
      id: 'critical-alerts',
      title: 'Critical Alerts',
      value: '3',
      change: -25.0,
      trend: 'down',
      icon: <AlertTriangle size={24} />
    }
  ];

  const generateSampleCharts = (): ChartData[] => [
    {
      id: 'patient-flow',
      title: 'Patient Flow Trends',
      type: 'line',
      timeframe: selectedTimeframe,
      data: [
        { date: '2025-11-22', admissions: 45, discharges: 38 },
        { date: '2025-11-23', admissions: 52, discharges: 41 },
        { date: '2025-11-24', admissions: 38, discharges: 44 },
        { date: '2025-11-25', admissions: 61, discharges: 35 },
        { date: '2025-11-26', admissions: 47, discharges: 48 },
        { date: '2025-11-27', admissions: 55, discharges: 42 },
        { date: '2025-11-28', admissions: 43, discharges: 39 }
      ]
    },
    {
      id: 'department-utilization',
      title: 'Department Utilization',
      type: 'bar',
      timeframe: selectedTimeframe,
      data: [
        { department: 'Emergency', utilization: 92 },
        { department: 'Surgery', utilization: 78 },
        { department: 'ICU', utilization: 85 },
        { department: 'Cardiology', utilization: 71 },
        { department: 'Pediatrics', utilization: 63 },
        { department: 'Orthopedics', utilization: 69 }
      ]
    },
    {
      id: 'revenue-breakdown',
      title: 'Revenue by Service',
      type: 'pie',
      timeframe: selectedTimeframe,
      data: [
        { service: 'Emergency Care', revenue: 680000 },
        { service: 'Surgery', revenue: 920000 },
        { service: 'Outpatient', revenue: 450000 },
        { service: 'Diagnostics', revenue: 230000 },
        { service: 'Pharmacy', revenue: 120000 }
      ]
    }
  ];

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp size={16} className="trend-up" />;
      case 'down': return <TrendingDown size={16} className="trend-down" />;
      default: return null;
    }
  };

  const getTrendClass = (trend: string) => {
    switch (trend) {
      case 'up': return 'positive';
      case 'down': return 'negative';
      default: return 'neutral';
    }
  };

  const timeframeOptions = [
    { value: '24h', label: '24 Hours' },
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' },
    { value: '90d', label: '90 Days' },
    { value: '1y', label: '1 Year' }
  ];

  const exportData = () => {
    const data = {
      metrics,
      charts,
      timeframe: selectedTimeframe,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hospital-analytics-${selectedTimeframe}-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const generateReport = (type: string) => {
    console.log(`Generating ${type} report...`);
    // In a real app, this would open a detailed report view
    alert(`${type.charAt(0).toUpperCase() + type.slice(1)} report will open in a new window`);
  };

  const downloadReport = (type: string) => {
    const reportData = {
      type,
      generatedAt: new Date().toISOString(),
      metrics: metrics,
      charts: charts.filter(c => c.id.includes(type) || type === 'daily'),
      timeframe: selectedTimeframe
    };
    
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${type}-report-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="analytics">
      <div className="analytics__header">
        <div className="analytics__title">
          <h1>Analytics Dashboard</h1>
          <p>Comprehensive healthcare analytics and performance insights</p>
        </div>
        <div className="analytics__controls">
          <div className="timeframe-selector">
            <Filter size={16} />
            <select 
              value={selectedTimeframe} 
              onChange={(e) => setSelectedTimeframe(e.target.value)}
              className="timeframe-select"
            >
              {timeframeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <button className="export-btn" onClick={exportData}>
            <Download size={16} />
            Export Data
          </button>
        </div>
      </div>

      <div className="analytics__metrics">
        {metrics.map(metric => (
          <div key={metric.id} className="metric-card">
            <div className="metric-card__icon">
              {metric.icon}
            </div>
            <div className="metric-card__content">
              <h3>{metric.title}</h3>
              <div className="metric-value">{metric.value}</div>
              <div className={`metric-change ${getTrendClass(metric.trend)}`}>
                {getTrendIcon(metric.trend)}
                <span>{Math.abs(metric.change)}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="analytics__charts">
        {charts.map(chart => (
          <div key={chart.id} className="chart-card">
            <div className="chart-card__header">
              <h3>{chart.title}</h3>
              <div className="chart-type">
                <BarChart3 size={16} />
                {chart.type.toUpperCase()}
              </div>
            </div>
            <div className="chart-card__content">
              {chart.type === 'line' && <LineChartComponent data={chart.data} />}
              {chart.type === 'bar' && <BarChartComponent data={chart.data} />}
              {chart.type === 'pie' && <PieChartComponent data={chart.data} />}
            </div>
          </div>
        ))}
      </div>

      <div className="analytics__reports">
        <h2>Reports & Documentation</h2>
        <div className="reports-grid">
          <ReportCard
            title="Daily Operations Report"
            data={{ records: 247, period: 'Last 24h', status: 'Ready' }}
            onView={() => generateReport('daily')}
            onDownload={() => downloadReport('daily')}
          />
          <ReportCard
            title="Weekly Performance Summary"
            data={{ records: 1543, period: 'Last 7 days', status: 'Ready' }}
            onView={() => generateReport('weekly')}
            onDownload={() => downloadReport('weekly')}
          />
          <ReportCard
            title="Monthly Financial Report"
            data={{ records: 6821, period: 'Current month', status: 'Processing' }}
            onView={() => generateReport('monthly')}
            onDownload={() => downloadReport('monthly')}
          />
          <ReportCard
            title="Quality Metrics Report"
            data={{ records: 892, period: 'Last 30 days', status: 'Ready' }}
            onView={() => generateReport('quality')}
            onDownload={() => downloadReport('quality')}
          />
        </div>
      </div>

      <div className="analytics__insights">
        <h2>Key Insights</h2>
        <div className="insights-grid">
          <div className="insight-card">
            <TrendingUp className="insight-icon positive" />
            <div>
              <h4>Patient Volume Increase</h4>
              <p>12.5% increase in patient admissions this week, indicating growing demand for services.</p>
            </div>
          </div>
          <div className="insight-card">
            <Clock className="insight-icon negative" />
            <div>
              <h4>Reduced Wait Times</h4>
              <p>Average wait times decreased by 8.2 minutes due to improved scheduling efficiency.</p>
            </div>
          </div>
          <div className="insight-card">
            <AlertTriangle className="insight-icon warning" />
            <div>
              <h4>Emergency Department Capacity</h4>
              <p>Emergency department at 92% capacity - consider resource reallocation during peak hours.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;