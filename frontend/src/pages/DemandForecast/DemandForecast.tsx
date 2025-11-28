import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Download, 
  RefreshCw, 
  Play, 
  Settings, 
  BarChart3,
  Users,
  Calendar,
  Target,
  AlertTriangle,
  CheckCircle,
  ArrowUp,
  ArrowDown,
  Minus,
  Clock,
  Hospital,
  Box,
  History,
  Table,
  Info,
  Gauge,
  CalendarCheck
} from 'lucide-react';
import DemandChart from '../../components/Charts/DemandChart';
import { hospitalAPI, ForecastRequest, ForecastResponse } from '../../services/api';
import './DemandForecast.css';

interface ForecastSummary {
  predicted_volume: number;
  capacity_utilization: number;
  accuracy: number;
  peak_day: string;
}

interface HistoricalData {
  last_week_volume: number;
  monthly_average: number;
  trend: {
    direction: 'increasing' | 'decreasing' | 'stable';
    rate: number;
  };
  seasonal_patterns: Array<{
    pattern: string;
    strength: 'strong' | 'moderate' | 'weak';
  }>;
}

interface DepartmentForecast {
  department: string;
  current: number;
  predicted: number;
}

interface ResourceRequirement {
  resource_type: string;
  required_amount: number;
}

interface ModelPerformance {
  mae: number;
  rmse: number;
  r2: number;
  confidence: number;
}

interface ForecastAlert {
  title: string;
  message: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
}

interface DailyForecast {
  date: string;
  predicted_volume: number;
  confidence_range: {
    lower: number;
    upper: number;
  };
  capacity_utilization: number;
  recommendations: string;
}

interface ForecastData {
  date: string;
  demand: number;
  predicted: number;
  confidence_upper: number;
  confidence_lower: number;
}

const DemandForecast: React.FC = () => {
  // State management
  const [forecastData, setForecastData] = useState<ForecastData[]>([]);
  const [forecastSummary, setForecastSummary] = useState<ForecastSummary>({
    predicted_volume: 0,
    capacity_utilization: 0,
    accuracy: 0,
    peak_day: '--'
  });
  const [historicalData, setHistoricalData] = useState<HistoricalData | null>(null);
  const [departmentForecasts, setDepartmentForecasts] = useState<DepartmentForecast[]>([]);
  const [resourceRequirements, setResourceRequirements] = useState<ResourceRequirement[]>([]);
  const [modelPerformance, setModelPerformance] = useState<ModelPerformance | null>(null);
  const [forecastAlerts, setForecastAlerts] = useState<ForecastAlert[]>([]);
  const [dailyForecasts, setDailyForecasts] = useState<DailyForecast[]>([]);

  // Configuration state
  const [forecastHorizon, setForecastHorizon] = useState(30);
  const [modelType, setModelType] = useState('random_forest');
  const [includeSeasonality, setIncludeSeasonality] = useState(true);
  const [weatherFactor, setWeatherFactor] = useState(true);
  const [holidayFactor, setHolidayFactor] = useState(true);
  const [epidemicFactor, setEpidemicFactor] = useState(false);
  const [chartType, setChartType] = useState<'line' | 'area' | 'confidence'>('line');

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'departments' | 'resources' | 'performance'>('overview');
  const [quickTimeframe, setQuickTimeframe] = useState<'7d' | '14d' | '30d' | '90d'>('30d');
  const [isConfigCollapsed, setIsConfigCollapsed] = useState(false);

  // Load initial data
  useEffect(() => {
    refreshForecastData();
  }, []);

  // Quick timeframe handler
  useEffect(() => {
    const timeframeMap = { '7d': 7, '14d': 14, '30d': 30, '90d': 90 };
    setForecastHorizon(timeframeMap[quickTimeframe]);
  }, [quickTimeframe]);

  const refreshForecastData = useCallback(async () => {
    try {
      // Load historical data (mock for now)
      setHistoricalData({
        last_week_volume: 856,
        monthly_average: 943,
        trend: {
          direction: 'increasing',
          rate: 2.3
        },
        seasonal_patterns: [
          { pattern: 'Monday peaks', strength: 'strong' },
          { pattern: 'Weekend lows', strength: 'moderate' }
        ]
      });
    } catch (error) {
      console.error('Failed to load historical data:', error);
    }
  }, []);

  const runDemandForecast = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const request: ForecastRequest = {
        horizon_days: forecastHorizon,
        model_type: modelType,
        chart_type: chartType
      };
      
      const response = await hospitalAPI.generateForecast(request);
      
      if (response.status === 'success' && response.forecast) {
        // Transform API data
        const data: ForecastData[] = response.forecast.forecast.dates.map((date: string, index: number) => ({
          date: date,
          demand: response.forecast!.historical.values[index] || 0,
          predicted: response.forecast!.forecast.values[index] || 0,
          confidence_upper: response.forecast!.confidence_bands?.upper[index] || 0,
          confidence_lower: response.forecast!.confidence_bands?.lower[index] || 0
        }));
        
        setForecastData(data);
        
        // Set summary data
        setForecastSummary({
          predicted_volume: Math.round(data.reduce((sum, d) => sum + d.predicted, 0) / data.length),
          capacity_utilization: 78.5,
          accuracy: 92.3,
          peak_day: data.reduce((max, d) => d.predicted > max.predicted ? d : max, data[0])?.date || '--'
        });
        
        // Generate mock department forecasts
        setDepartmentForecasts([
          { department: 'Emergency', current: 45, predicted: 52 },
          { department: 'Surgery', current: 23, predicted: 28 },
          { department: 'ICU', current: 18, predicted: 16 },
          { department: 'Cardiology', current: 31, predicted: 35 }
        ]);
        
        // Generate mock resource requirements
        setResourceRequirements([
          { resource_type: 'Nurses', required_amount: 45 },
          { resource_type: 'Beds', required_amount: 78 },
          { resource_type: 'Equipment', required_amount: 23 },
          { resource_type: 'Medication', required_amount: 34 }
        ]);
        
        // Set model performance
        setModelPerformance({
          mae: 12.5,
          rmse: 18.7,
          r2: 0.923,
          confidence: 0.92
        });
        
        // Generate alerts
        setForecastAlerts([
          {
            title: 'High Demand Alert',
            message: 'Expected 15% increase in emergency department visits next week',
            severity: 'high'
          }
        ]);
        
        // Generate daily forecasts
        setDailyForecasts(
          data.slice(0, 7).map(d => ({
            date: d.date,
            predicted_volume: Math.round(d.predicted),
            confidence_range: {
              lower: Math.round(d.confidence_lower),
              upper: Math.round(d.confidence_upper)
            },
            capacity_utilization: Math.random() * 40 + 60,
            recommendations: 'Monitor staffing levels'
          }))
        );
        
      } else {
        throw new Error(response.message || 'Failed to generate forecast');
      }
    } catch (err) {
      console.error('Forecast generation failed:', err);
      setError('Failed to generate forecast. Using mock data for demonstration.');
      
      // Generate mock data as fallback
      await generateMockData();
    }
    
    setIsLoading(false);
  }, [forecastHorizon, modelType, chartType]);

  const generateMockData = async () => {
    // Generate sample data as fallback
    const data: ForecastData[] = [];
    const startDate = new Date();
    
    for (let i = 0; i < forecastHorizon; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      const baseValue = 200 + Math.sin(i * 0.1) * 50;
      const predicted = Math.max(0, Math.round(baseValue + (Math.random() - 0.5) * 40));
      const demand = Math.max(0, Math.round(baseValue + (Math.random() - 0.5) * 30));
      
      data.push({
        date: date.toISOString().split('T')[0],
        demand: demand,
        predicted: predicted,
        confidence_upper: predicted + 20,
        confidence_lower: Math.max(0, predicted - 20)
      });
    }
    
    setForecastData(data);
    
    // Set mock summary data
    setForecastSummary({
      predicted_volume: Math.round(data.reduce((sum, d) => sum + d.predicted, 0) / data.length),
      capacity_utilization: 78.5,
      accuracy: 85.2,
      peak_day: data.reduce((max, d) => d.predicted > max.predicted ? d : max, data[0])?.date || '--'
    });
  };

  const exportForecast = () => {
    if (forecastData.length === 0) {
      alert('No forecast data to export. Please generate forecast first.');
      return;
    }
    
    const headers = ['Date', 'Predicted Volume', 'Historical Demand', 'Upper Confidence', 'Lower Confidence'];
    const csvContent = [
      headers.join(','),
      ...forecastData.map(day => [
        day.date,
        day.predicted,
        day.demand,
        day.confidence_upper,
        day.confidence_lower
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `demand_forecast_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'increasing': return <ArrowUp size={16} className="text-green-600" />;
      case 'decreasing': return <ArrowDown size={16} className="text-red-600" />;
      default: return <Minus size={16} className="text-gray-600" />;
    }
  };

  const getAlertIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="text-red-600" />;
      case 'high': return <AlertTriangle className="text-orange-600" />;
      case 'medium': return <Info className="text-blue-600" />;
      case 'low': return <CheckCircle className="text-green-600" />;
      default: return <Info className="text-gray-600" />;
    }
  };

  const getAlertClass = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-50 border-red-200 text-red-800';
      case 'high': return 'bg-orange-50 border-orange-200 text-orange-800';
      case 'medium': return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'low': return 'bg-green-50 border-green-200 text-green-800';
      default: return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 95) return 'bg-red-500';
    if (utilization >= 85) return 'bg-orange-500';
    if (utilization >= 70) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getUtilizationLevel = (utilization: number) => {
    if (utilization >= 95) return 'Critical';
    if (utilization >= 85) return 'High';
    if (utilization >= 70) return 'Moderate';
    return 'Normal';
  };

  return (
    <div className="demand-forecast">
      <div className="container">
        {/* Enhanced Header with Quick Actions */}
        <motion.div 
          className="demand-forecast__header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="demand-forecast__title-section">
            <h1 className="demand-forecast__title">
              <BarChart3 size={32} className="mr-3" />
              Demand Forecasting
            </h1>
            <p className="demand-forecast__subtitle">
              AI-powered patient demand prediction and resource planning
            </p>
          </div>
          
          <div className="demand-forecast__header-controls">
            {/* Quick Timeframe Selector */}
            <div className="quick-timeframe-selector">
              <label className="control-label">Quick Select:</label>
              <div className="timeframe-buttons">
                {(['7d', '14d', '30d', '90d'] as const).map((period) => (
                  <button
                    key={period}
                    className={`timeframe-btn ${quickTimeframe === period ? 'active' : ''}`}
                    onClick={() => setQuickTimeframe(period)}
                  >
                    {period === '7d' && '7 Days'}
                    {period === '14d' && '2 Weeks'}
                    {period === '30d' && '1 Month'}
                    {period === '90d' && '3 Months'}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="demand-forecast__actions">
              <button 
                className="btn btn--outline-primary"
                onClick={refreshForecastData}
                disabled={isLoading}
                title="Refresh historical data"
              >
                <RefreshCw size={16} className={`mr-2 ${isLoading ? 'spinning' : ''}`} />
                Refresh
              </button>
              <button 
                className="btn btn--primary btn--with-badge"
                onClick={runDemandForecast}
                disabled={isLoading}
                title="Generate new forecast with current settings"
              >
                <Play size={16} className="mr-2" />
                {isLoading ? 'Generating...' : 'Generate Forecast'}
                {isLoading && <div className="btn-loading-indicator" />}
              </button>
              <button 
                className="btn btn--success"
                onClick={exportForecast}
                disabled={forecastData.length === 0}
                title="Export forecast data to CSV"
              >
                <Download size={16} className="mr-2" />
                Export
              </button>
            </div>
          </div>
        </motion.div>

        {/* Compact Summary Cards */}
        <motion.div 
          className="demand-forecast__summary metrics-grid"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <motion.div 
            className="compact-card compact-card--patients"
            whileHover={{ scale: 1.02, boxShadow: "0 8px 25px rgba(0,0,0,0.15)" }}
            transition={{ duration: 0.2 }}
          >
            <div className="compact-card__icon">
              <Users size={20} />
            </div>
            <div className="compact-card__content">
              <div className="compact-card__value">
                {isLoading ? (
                  <div className="skeleton-loader">...</div>
                ) : (
                  <span className="value-animation">
                    {forecastSummary.predicted_volume.toLocaleString()}
                  </span>
                )}
              </div>
              <div className="compact-card__label">Predicted Patients</div>
              <div className="compact-card__period">Next 7 days</div>
            </div>
            <div className="compact-card__trend">
              <ArrowUp size={12} />
              <span>+8.5%</span>
            </div>
          </motion.div>

          <motion.div 
            className="compact-card compact-card--utilization"
            whileHover={{ scale: 1.02, boxShadow: "0 8px 25px rgba(0,0,0,0.15)" }}
            transition={{ duration: 0.2 }}
          >
            <div className="compact-card__icon">
              <Gauge size={20} />
            </div>
            <div className="compact-card__content">
              <div className="compact-card__value">
                {isLoading ? (
                  <div className="skeleton-loader">...</div>
                ) : (
                  <span className="value-animation">
                    {forecastSummary.capacity_utilization.toFixed(1)}%
                  </span>
                )}
              </div>
              <div className="compact-card__label">Capacity Usage</div>
              <div className="compact-card__period">Peak expected</div>
            </div>
            <div className="compact-card__progress">
              <div 
                className="progress-bar-mini"
                style={{ width: `${forecastSummary.capacity_utilization}%` }}
              />
            </div>
          </motion.div>

          <motion.div 
            className="compact-card compact-card--accuracy"
            whileHover={{ scale: 1.02, boxShadow: "0 8px 25px rgba(0,0,0,0.15)" }}
            transition={{ duration: 0.2 }}
          >
            <div className="compact-card__icon">
              <Target size={20} />
            </div>
            <div className="compact-card__content">
              <div className="compact-card__value">
                {isLoading ? (
                  <div className="skeleton-loader">...</div>
                ) : (
                  <span className="value-animation">
                    {forecastSummary.accuracy.toFixed(1)}%
                  </span>
                )}
              </div>
              <div className="compact-card__label">Model Accuracy</div>
              <div className="compact-card__period">Historical data</div>
            </div>
            <div className="compact-card__status">
              <CheckCircle size={12} />
              <span>Excellent</span>
            </div>
          </motion.div>

          <motion.div 
            className="compact-card compact-card--peak"
            whileHover={{ scale: 1.02, boxShadow: "0 8px 25px rgba(0,0,0,0.15)" }}
            transition={{ duration: 0.2 }}
          >
            <div className="compact-card__icon">
              <CalendarCheck size={20} />
            </div>
            <div className="compact-card__content">
              <div className="compact-card__value">
                {isLoading ? (
                  <div className="skeleton-loader">...</div>
                ) : (
                  <span className="value-animation">
                    {forecastSummary.peak_day ? new Date(forecastSummary.peak_day).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '--'}
                  </span>
                )}
              </div>
              <div className="compact-card__label">Peak Day</div>
              <div className="compact-card__period">Highest demand</div>
            </div>
            <div className="compact-card__alert">
              <AlertTriangle size={12} />
              <span>Prepare</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Compact Configuration and Analysis Row */}
        <motion.div 
          className="demand-forecast__config-row compact-row"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          {/* Compact Smart Configuration Panel */}
          <motion.div 
            className="compact-config-panel"
            whileHover={{ boxShadow: "0 8px 20px rgba(0,0,0,0.08)" }}
            transition={{ duration: 0.3 }}
          >
            <div className="compact-config-header">
              <div className="config-title-section">
                <Settings size={18} className="config-icon" />
                <h4 className="config-title">Quick Configuration</h4>
                <div className="config-status">
                  <div className="status-dot active"></div>
                  <span>Ready</span>
                </div>
              </div>
              <motion.button 
                className="config-toggle-btn"
                onClick={() => setIsConfigCollapsed(!isConfigCollapsed)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <motion.div
                  animate={{ rotate: isConfigCollapsed ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <ArrowDown size={14} />
                </motion.div>
              </motion.button>
            </div>

            <motion.div 
              className="compact-config-body"
              initial={false}
              animate={{ 
                height: isConfigCollapsed ? 0 : 'auto',
                opacity: isConfigCollapsed ? 0 : 1 
              }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              style={{ overflow: 'hidden' }}
            >
              <div className="config-inline-controls">
                {/* Inline Settings */}
                <div className="inline-setting">
                  <label className="setting-label">Horizon</label>
                  <div className="mini-selector">
                    {[7, 14, 30, 90].map((days) => (
                      <button
                        key={days}
                        className={`mini-btn ${forecastHorizon === days ? 'active' : ''}`}
                        onClick={() => setForecastHorizon(days)}
                      >
                        {days}d
                      </button>
                    ))}
                  </div>
                </div>

                <div className="inline-setting">
                  <label className="setting-label">Model</label>
                  <select 
                    value={modelType} 
                    onChange={(e) => setModelType(e.target.value)}
                    className="compact-select"
                  >
                    <option value="linear_regression">Linear (Fast)</option>
                    <option value="random_forest">Random Forest ⭐</option>
                    <option value="gradient_boosting">Gradient Boost</option>
                    <option value="arima">ARIMA</option>
                  </select>
                </div>

                <div className="inline-setting">
                  <label className="setting-label">Factors</label>
                  <div className="factor-toggles-inline">
                    <motion.button
                      className={`factor-btn ${includeSeasonality ? 'active' : ''}`}
                      onClick={() => setIncludeSeasonality(!includeSeasonality)}
                      whileTap={{ scale: 0.95 }}
                      title="Seasonal Patterns"
                    >
                      📅
                    </motion.button>
                    <motion.button
                      className={`factor-btn ${weatherFactor ? 'active' : ''}`}
                      onClick={() => setWeatherFactor(!weatherFactor)}
                      whileTap={{ scale: 0.95 }}
                      title="Weather Impact"
                    >
                      🌤️
                    </motion.button>
                    <motion.button
                      className={`factor-btn ${holidayFactor ? 'active' : ''}`}
                      onClick={() => setHolidayFactor(!holidayFactor)}
                      whileTap={{ scale: 0.95 }}
                      title="Holidays & Events"
                    >
                      🎉
                    </motion.button>
                    <motion.button
                      className={`factor-btn ${epidemicFactor ? 'active' : ''}`}
                      onClick={() => setEpidemicFactor(!epidemicFactor)}
                      whileTap={{ scale: 0.95 }}
                      title="Health Alerts"
                    >
                      🦠
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Enhanced Historical Performance Panel */}
          <motion.div 
            className="historical-panel enhanced"
            whileHover={{ boxShadow: "0 8px 20px rgba(0,0,0,0.08)" }}
            transition={{ duration: 0.3 }}
          >
            <div className="historical-panel__header">
              <div className="panel-title-section">
                <BarChart3 size={18} className="panel-icon" />
                <h4 className="panel-title">Historical Insights</h4>
              </div>
              <div className="panel-badge">
                <CheckCircle size={12} />
                <span>Live Data</span>
              </div>
            </div>
            
            <div className="historical-panel__body">
              <div className="historical-metrics">
                <div className="metric-item">
                  <div className="metric-value">
                    {historicalData?.last_week_volume?.toLocaleString() || '0'}
                  </div>
                  <div className="metric-label">Last Week</div>
                  <div className="metric-change positive">
                    <ArrowUp size={10} />
                    +12%
                  </div>
                </div>
                
                <div className="metric-item">
                  <div className="metric-value">
                    {historicalData?.monthly_average?.toLocaleString() || '0'}
                  </div>
                  <div className="metric-label">Monthly Avg</div>
                  <div className="metric-change positive">
                    <ArrowUp size={10} />
                    +8%
                  </div>
                </div>
              </div>
              
              <div className="trend-section">
                <div className="trend-header">
                  <span className="trend-title">Trend</span>
                  {historicalData?.trend && getTrendIcon(historicalData.trend.direction)}
                </div>
                <div className="trend-description">
                  {historicalData?.trend && (
                    <span className="trend-text">
                      {historicalData.trend.direction === 'increasing' && 
                        `↗️ Growing ${historicalData.trend.rate.toFixed(1)}% weekly`}
                      {historicalData.trend.direction === 'decreasing' && 
                        `↘️ Declining ${Math.abs(historicalData.trend.rate).toFixed(1)}% weekly`}
                      {historicalData.trend.direction === 'stable' && '➡️ Stable pattern'}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="patterns-section">
                <span className="patterns-title">Key Patterns</span>
                <div className="patterns-tags">
                  {historicalData?.seasonal_patterns?.map((pattern, index) => (
                    <span key={index} className={`pattern-tag ${pattern.strength}`}>
                      {pattern.pattern}
                    </span>
                  )) || (
                    <span className="pattern-tag loading">Loading patterns...</span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Smart Alerts Panel */}
          <motion.div 
            className="smart-alerts-panel"
            whileHover={{ boxShadow: "0 8px 20px rgba(0,0,0,0.08)" }}
            transition={{ duration: 0.3 }}
          >
            <div className="alerts-panel__header">
              <div className="panel-title-section">
                <AlertTriangle size={18} className="panel-icon" />
                <h4 className="panel-title">Smart Alerts</h4>
              </div>
              <div className="alerts-counter">
                <span className="counter-badge">
                  {forecastAlerts.length}
                </span>
              </div>
            </div>
            
            <div className="alerts-panel__body">
              {forecastAlerts.length > 0 ? (
                <div className="alerts-list">
                  {forecastAlerts.map((alert, index) => (
                    <motion.div 
                      key={index} 
                      className={`smart-alert ${alert.severity}`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="alert-indicator">
                        <div className={`alert-dot ${alert.severity}`}></div>
                      </div>
                      <div className="alert-content">
                        <h5 className="alert-title">{alert.title}</h5>
                        <p className="alert-message">{alert.message}</p>
                        <div className="alert-meta">
                          <span className="alert-severity">{alert.severity.toUpperCase()}</span>
                          <span className="alert-time">Just now</span>
                        </div>
                      </div>
                      <div className="alert-actions">
                        <motion.button 
                          className="alert-action-btn"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          title="View details"
                        >
                          <Info size={12} />
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="alerts-empty-state">
                  <div className="empty-icon">
                    <CheckCircle size={32} />
                  </div>
                  <h5 className="empty-title">All Clear</h5>
                  <p className="empty-message">
                    No alerts at the moment. Run forecast to generate intelligent alerts.
                  </p>
                  <button 
                    className="generate-alerts-btn"
                    onClick={runDemandForecast}
                    disabled={isLoading}
                  >
                    {isLoading ? 'Generating...' : 'Generate Alerts'}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>

        {/* Main Chart */}
        <motion.div 
          className="demand-forecast__chart-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <div className="chart-panel">
            <div className="chart-panel__header">
              <div className="chart-panel__title">
                <BarChart3 size={20} className="mr-2" />
                <h3>Demand Forecast Visualization</h3>
              </div>
              <div className="chart-type-selector">
                <label className={`chart-type-option ${chartType === 'line' ? 'active' : ''}`}>
                  <input 
                    type="radio" 
                    name="chart-type" 
                    value="line" 
                    checked={chartType === 'line'}
                    onChange={(e) => setChartType(e.target.value as 'line' | 'area' | 'confidence')}
                  />
                  Line Chart
                </label>
                <label className={`chart-type-option ${chartType === 'area' ? 'active' : ''}`}>
                  <input 
                    type="radio" 
                    name="chart-type" 
                    value="area" 
                    checked={chartType === 'area'}
                    onChange={(e) => setChartType(e.target.value as 'line' | 'area' | 'confidence')}
                  />
                  Area Chart
                </label>
                <label className={`chart-type-option ${chartType === 'confidence' ? 'active' : ''}`}>
                  <input 
                    type="radio" 
                    name="chart-type" 
                    value="confidence" 
                    checked={chartType === 'confidence'}
                    onChange={(e) => setChartType(e.target.value as 'line' | 'area' | 'confidence')}
                  />
                  Confidence Bands
                </label>
              </div>
            </div>
            <div className="chart-panel__body">
              {isLoading ? (
                <div className="chart-loading">
                  <div className="loading-spinner"></div>
                  <p>Generating demand forecast...</p>
                  <p className="text-muted">Training ML model and analyzing patterns</p>
                </div>
              ) : forecastData.length > 0 ? (
                <DemandChart 
                  data={forecastData}
                  chartType={chartType}
                  title="Patient Demand Forecast"
                  height={400}
                />
              ) : (
                <div className="chart-placeholder">
                  <BarChart3 size={64} className="chart-placeholder__icon" />
                  <p>Generate forecast to view demand predictions</p>
                  <p className="text-muted">Configure parameters and click "Generate Forecast"</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Enhanced Tabbed Analysis Section */}
        <motion.div 
          className="demand-forecast__analysis-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          <div className="analysis-panel">
            {/* Tab Navigation */}
            <div className="analysis-tabs">
              <button 
                className={`analysis-tab ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                <BarChart3 size={16} className="mr-2" />
                Overview
              </button>
              <button 
                className={`analysis-tab ${activeTab === 'departments' ? 'active' : ''}`}
                onClick={() => setActiveTab('departments')}
              >
                <Hospital size={16} className="mr-2" />
                Departments
                {departmentForecasts.length > 0 && (
                  <span className="tab-badge">{departmentForecasts.length}</span>
                )}
              </button>
              <button 
                className={`analysis-tab ${activeTab === 'resources' ? 'active' : ''}`}
                onClick={() => setActiveTab('resources')}
              >
                <Box size={16} className="mr-2" />
                Resources
                {resourceRequirements.length > 0 && (
                  <span className="tab-badge">{resourceRequirements.length}</span>
                )}
              </button>
              <button 
                className={`analysis-tab ${activeTab === 'performance' ? 'active' : ''}`}
                onClick={() => setActiveTab('performance')}
              >
                <Target size={16} className="mr-2" />
                Performance
              </button>
            </div>

            {/* Tab Content */}
            <div className="analysis-content">
              {activeTab === 'overview' && (
                <motion.div 
                  className="tab-pane"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="overview-grid">
                    {/* Key Insights */}
                    <div className="insight-card">
                      <div className="insight-header">
                        <TrendingUp size={20} className="insight-icon" />
                        <h4>Key Insights</h4>
                      </div>
                      <div className="insight-list">
                        <div className="insight-item">
                          <div className="insight-indicator positive"></div>
                          <span>15% increase expected in Emergency visits</span>
                        </div>
                        <div className="insight-item">
                          <div className="insight-indicator neutral"></div>
                          <span>Surgery department stable</span>
                        </div>
                        <div className="insight-item">
                          <div className="insight-indicator negative"></div>
                          <span>ICU capacity may be tight on weekends</span>
                        </div>
                      </div>
                    </div>

                    {/* Recommendations */}
                    <div className="recommendation-card">
                      <div className="recommendation-header">
                        <CheckCircle size={20} className="recommendation-icon" />
                        <h4>Smart Recommendations</h4>
                      </div>
                      <div className="recommendation-list">
                        <div className="recommendation-item high">
                          <span className="priority-badge high">High</span>
                          <span>Schedule additional nursing staff for Monday-Wednesday</span>
                        </div>
                        <div className="recommendation-item medium">
                          <span className="priority-badge medium">Medium</span>
                          <span>Prepare extra ICU beds for weekend surge</span>
                        </div>
                        <div className="recommendation-item low">
                          <span className="priority-badge low">Low</span>
                          <span>Consider equipment maintenance during low-demand periods</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'departments' && (
                <motion.div 
                  className="tab-pane"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="department-analysis">
                    {departmentForecasts.length > 0 ? (
                      <>
                        <div className="department-cards">
                          {departmentForecasts.map((dept, index) => {
                            const change = dept.predicted - dept.current;
                            const changePercent = dept.current > 0 ? (change / dept.current * 100) : 0;
                            const trendClass = change > 0 ? 'trending-up' : change < 0 ? 'trending-down' : 'stable';
                            
                            return (
                              <div key={index} className={`department-card ${trendClass}`}>
                                <div className="department-card__header">
                                  <h5>{dept.department}</h5>
                                  <div className={`trend-indicator ${trendClass}`}>
                                    {change > 0 ? <ArrowUp size={16} /> : 
                                     change < 0 ? <ArrowDown size={16} /> : 
                                     <Minus size={16} />}
                                  </div>
                                </div>
                                <div className="department-card__metrics">
                                  <div className="metric-pair">
                                    <span className="metric-label">Current</span>
                                    <span className="metric-value">{dept.current}</span>
                                  </div>
                                  <div className="metric-pair">
                                    <span className="metric-label">Predicted</span>
                                    <span className="metric-value">{dept.predicted}</span>
                                  </div>
                                </div>
                                <div className="department-card__change">
                                  <span className={`change-value ${trendClass}`}>
                                    {change > 0 ? '+' : ''}{change} ({changePercent.toFixed(1)}%)
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    ) : (
                      <div className="empty-state">
                        <Hospital size={48} className="empty-icon" />
                        <h4>No Department Data</h4>
                        <p>Generate a forecast to view department-specific predictions</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'resources' && (
                <motion.div 
                  className="tab-pane"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="resource-analysis">
                    {resourceRequirements.length > 0 ? (
                      <div className="resource-planning">
                        <div className="resource-summary">
                          <h4>Resource Allocation Plan</h4>
                          <p className="text-muted">Optimized resource distribution based on demand forecast</p>
                        </div>
                        <div className="resource-grid">
                          {resourceRequirements.map((resource, index) => {
                            const total = resourceRequirements.reduce((sum, r) => sum + r.required_amount, 0);
                            const percentage = ((resource.required_amount / total) * 100);
                            
                            return (
                              <div key={index} className="resource-card">
                                <div className="resource-card__header">
                                  <div className="resource-icon">
                                    {resource.resource_type === 'Nurses' && <Users size={24} />}
                                    {resource.resource_type === 'Beds' && <Hospital size={24} />}
                                    {resource.resource_type === 'Equipment' && <Box size={24} />}
                                    {resource.resource_type === 'Medication' && <Box size={24} />}
                                  </div>
                                  <h5>{resource.resource_type}</h5>
                                </div>
                                <div className="resource-card__content">
                                  <div className="resource-amount">
                                    <span className="amount-value">{resource.required_amount}</span>
                                    <span className="amount-label">units needed</span>
                                  </div>
                                  <div className="resource-progress">
                                    <div 
                                      className="progress-bar"
                                      style={{ '--progress': `${percentage}%` } as any}
                                    >
                                      <div className="progress-fill"></div>
                                    </div>
                                    <span className="progress-text">{percentage.toFixed(1)}% of total</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="empty-state">
                        <Box size={48} className="empty-icon" />
                        <h4>No Resource Data</h4>
                        <p>Generate a forecast to view resource requirements</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'performance' && (
                <motion.div 
                  className="tab-pane"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="performance-analysis">
                    {modelPerformance ? (
                      <div className="performance-dashboard">
                        <div className="performance-metrics-grid">
                          <div className="performance-metric">
                            <div className="metric-icon">
                              <Target size={24} />
                            </div>
                            <div className="metric-data">
                              <span className="metric-value">{modelPerformance.mae.toFixed(2)}</span>
                              <span className="metric-label">Mean Absolute Error</span>
                            </div>
                            <div className="metric-status good">Good</div>
                          </div>
                          
                          <div className="performance-metric">
                            <div className="metric-icon">
                              <BarChart3 size={24} />
                            </div>
                            <div className="metric-data">
                              <span className="metric-value">{modelPerformance.rmse.toFixed(2)}</span>
                              <span className="metric-label">Root Mean Square Error</span>
                            </div>
                            <div className="metric-status excellent">Excellent</div>
                          </div>
                          
                          <div className="performance-metric">
                            <div className="metric-icon">
                              <TrendingUp size={24} />
                            </div>
                            <div className="metric-data">
                              <span className="metric-value">{modelPerformance.r2.toFixed(3)}</span>
                              <span className="metric-label">R² Score</span>
                            </div>
                            <div className="metric-status excellent">Excellent</div>
                          </div>
                        </div>
                        
                        <div className="confidence-section">
                          <h4>Model Confidence</h4>
                          <div className="confidence-visualization">
                            <div className="confidence-meter">
                              <div 
                                className={`confidence-fill ${
                                  modelPerformance.confidence >= 0.8 ? 'high' : 
                                  modelPerformance.confidence >= 0.6 ? 'medium' : 'low'
                                }`}
                                style={{ width: `${modelPerformance.confidence * 100}%` }}
                              />
                              <span className="confidence-value">
                                {(modelPerformance.confidence * 100).toFixed(1)}%
                              </span>
                            </div>
                            <div className="confidence-description">
                              {modelPerformance.confidence >= 0.8 ? 
                                "High confidence - Predictions are highly reliable" :
                                modelPerformance.confidence >= 0.6 ?
                                "Medium confidence - Predictions are moderately reliable" :
                                "Low confidence - Use predictions with caution"
                              }
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="empty-state">
                        <Target size={48} className="empty-icon" />
                        <h4>No Performance Data</h4>
                        <p>Generate a forecast to view model performance metrics</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>



        {/* Model Performance and History */}
        <motion.div 
          className="demand-forecast__metrics-row"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}
        >
          {/* Model Performance */}
          <div className="performance-panel">
            <div className="performance-panel__header">
              <BarChart3 size={20} className="mr-2" />
              <h3>Model Performance</h3>
            </div>
            <div className="performance-panel__body">
              {modelPerformance ? (
                <>
                  <div className="performance-metrics">
                    <div className="metric">
                      <h4 className="metric__value text-primary">
                        {modelPerformance.mae.toFixed(2)}
                      </h4>
                      <p className="metric__label">MAE</p>
                    </div>
                    <div className="metric">
                      <h4 className="metric__value text-success">
                        {modelPerformance.rmse.toFixed(2)}
                      </h4>
                      <p className="metric__label">RMSE</p>
                    </div>
                    <div className="metric">
                      <h4 className="metric__value text-info">
                        {modelPerformance.r2.toFixed(3)}
                      </h4>
                      <p className="metric__label">R²</p>
                    </div>
                  </div>
                  
                  <div className="confidence-meter">
                    <div className="progress-bar">
                      <div 
                        className={`progress-fill ${
                          modelPerformance.confidence >= 0.8 ? 'bg-success' :
                          modelPerformance.confidence >= 0.6 ? 'bg-warning' : 'bg-danger'
                        }`}
                        style={{ width: `${modelPerformance.confidence * 100}%` }}
                      >
                        <span className="progress-text">
                          {(modelPerformance.confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <p className="progress-label">Overall Model Confidence</p>
                  </div>
                </>
              ) : (
                <div className="performance-placeholder">
                  <Target size={48} className="mb-3" />
                  <p>Generate forecast to view model performance</p>
                </div>
              )}
            </div>
          </div>

          {/* Forecast History */}
          <div className="history-panel">
            <div className="history-panel__header">
              <History size={20} className="mr-2" />
              <h3>Forecast History</h3>
            </div>
            <div className="history-panel__body">
              <div className="history-item">
                <div className="history-item__content">
                  <Info size={16} className="history-item__icon text-info" />
                  <div>
                    <p>No forecast history available</p>
                    <small className="text-muted">Run forecasts to build history</small>
                  </div>
                </div>
                <small className="text-muted">--</small>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Detailed Forecast Table */}
        <motion.div 
          className="demand-forecast__table-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.6 }}
        >
          <div className="table-panel">
            <div className="table-panel__header">
              <Table size={20} className="mr-2" />
              <h3>Detailed Forecast Data</h3>
            </div>
            <div className="table-panel__body">
              <div className="table-responsive">
                <table className="detailed-forecast-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Day</th>
                      <th>Predicted Volume</th>
                      <th>Confidence Range</th>
                      <th>Capacity Utilization</th>
                      <th>Alert Level</th>
                      <th>Recommendations</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dailyForecasts.length > 0 ? (
                      dailyForecasts.map((day, index) => {
                        const date = new Date(day.date);
                        const utilizationColor = getUtilizationColor(day.capacity_utilization);
                        const utilizationLevel = getUtilizationLevel(day.capacity_utilization);
                        
                        return (
                          <tr key={index}>
                            <td>{date.toLocaleDateString()}</td>
                            <td>{date.toLocaleDateString('en-US', { weekday: 'short' })}</td>
                            <td>{day.predicted_volume}</td>
                            <td>{day.confidence_range.lower} - {day.confidence_range.upper}</td>
                            <td>
                              <div className="utilization-bar">
                                <div 
                                  className={`utilization-fill ${utilizationColor}`}
                                  style={{ width: `${day.capacity_utilization}%` }}
                                >
                                  {day.capacity_utilization.toFixed(0)}%
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className={`badge badge--${utilizationColor.replace('bg-', '')}`}>
                                {utilizationLevel}
                              </span>
                            </td>
                            <td>
                              <small className="text-muted">{day.recommendations}</small>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={7} className="text-center text-muted py-4">
                          <Calendar size={48} className="mb-3" />
                          <p>No forecast data available</p>
                          <p className="text-muted">Generate forecast to view detailed predictions</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Error Display */}
        {error && (
          <motion.div 
            className="demand-forecast__error"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="error-card">
              <AlertTriangle size={24} className="error-icon" />
              <div className="error-content">
                <h3>Forecast Generation Issue</h3>
                <p>{error}</p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default DemandForecast;