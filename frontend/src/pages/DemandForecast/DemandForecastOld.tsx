import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Calendar, Download, RefreshCw, Settings, AlertCircle } from 'lucide-react';
import DemandChart from '../../components/Charts/DemandChart';
import MetricCard from '../../components/MetricCard/MetricCard';
import { hospitalAPI, ForecastRequest, ForecastResponse } from '../../services/api';
import './DemandForecast.css';

interface ForecastData {
  date: string;
  demand: number;
  predicted: number;
  confidence_upper: number;
  confidence_lower: number;
}

const DemandForecast: React.FC = () => {
  const [forecastData, setForecastData] = useState<ForecastData[]>([]);
  const [apiResponse, setApiResponse] = useState<ForecastResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDays, setSelectedDays] = useState(30);
  const [chartType, setChartType] = useState<'line' | 'area' | 'confidence'>('line');
  const [modelType, setModelType] = useState('random_forest');

  const fetchForecastData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Call real Flask API
      const request: ForecastRequest = {
        horizon_days: selectedDays,
        model_type: modelType,
        chart_type: chartType
      };
      
      const response = await hospitalAPI.generateForecast(request);
      
      if (response.status === 'success' && response.forecast) {
        setApiResponse(response);
        
        // Transform API data to component format
        const data: ForecastData[] = response.forecast.forecast.dates.map((date: string, index: number) => ({
          date: date,
          demand: response.forecast!.historical.values[index] || 0,
          predicted: response.forecast!.forecast.values[index] || 0,
          confidence_upper: response.forecast!.confidence_bands?.upper[index] || 0,
          confidence_lower: response.forecast!.confidence_bands?.lower[index] || 0
        }));
        
        setForecastData(data);
      } else {
        throw new Error(response.message || 'Failed to generate forecast');
      }
      
    } catch (err) {
      console.error('Forecast API error:', err);
      setError(err instanceof Error ? err.message : 'Failed to load forecast data');
      
      // Fallback to mock data
      await generateMockData();
    }
    
    setIsLoading(false);
  }, [selectedDays, chartType, modelType]);

  useEffect(() => {
    fetchForecastData();
  }, [fetchForecastData]);

  const generateMockData = async () => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Generate sample data as fallback
    const data: ForecastData[] = [];
    const startDate = new Date();
    
    for (let i = 0; i < selectedDays; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      const baseValue = 50 + Math.sin(i * 0.1) * 20 + Math.random() * 10;
      const trend = i * 0.5;
      const seasonal = Math.sin(i * 0.2) * 15;
      
      const demand = Math.max(0, Math.round(baseValue + trend + seasonal));
      const predicted = Math.max(0, Math.round(baseValue + trend + seasonal + (Math.random() - 0.5) * 5));
      
      data.push({
        date: date.toISOString().split('T')[0],
        demand: i < 20 ? demand : 0, // Historical data for first 20 days
        predicted: predicted,
        confidence_upper: predicted + 10 + Math.random() * 5,
        confidence_lower: Math.max(0, predicted - 10 - Math.random() * 5)
      });
    }
    
    setForecastData(data);
    setIsLoading(false);
  };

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

  return (
    <div className="demand-forecast">
      <div className="demand-forecast__container">
        {/* Header */}
        <motion.div 
          className="demand-forecast__header"
          variants={headerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="demand-forecast__title-section">
            <h1 className="demand-forecast__title">
              Demand Forecasting
            </h1>
            <p className="demand-forecast__subtitle">
              AI-powered predictions for hospital resource planning
            </p>
          </div>
          
          <div className="demand-forecast__controls">
            <div className="control-group">
              <label className="control-label">Forecast Period</label>
              <select 
                className="control-select"
                value={selectedDays}
                onChange={(e) => setSelectedDays(Number(e.target.value))}
              >
                <option value={7}>7 Days</option>
                <option value={14}>14 Days</option>
                <option value={30}>30 Days</option>
                <option value={60}>60 Days</option>
                <option value={90}>90 Days</option>
              </select>
            </div>
            
            <motion.button
              className="control-btn control-btn--primary"
              onClick={fetchForecastData}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              disabled={isLoading}
            >
              <RefreshCw size={16} />
              {isLoading ? 'Loading...' : 'Refresh'}
            </motion.button>
          </div>
        </motion.div>

        {/* Key Metrics */}
        <motion.div 
          className="demand-forecast__metrics"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <MetricCard
            title="Avg Daily Demand"
            value={isLoading ? 0 : Math.round(forecastData.reduce((sum, d) => sum + d.predicted, 0) / forecastData.length)}
            subtitle="Predicted average"
            icon={<TrendingUp size={24} />}
            color="primary"
            trend={{ value: 8.5, direction: 'up' }}
            isLoading={isLoading}
          />
          
          <MetricCard
            title="Peak Demand"
            value={isLoading ? 0 : Math.max(...forecastData.map(d => d.predicted))}
            subtitle="Maximum predicted"
            icon={<AlertCircle size={24} />}
            color="warning"
            trend={{ value: 12.3, direction: 'up' }}
            isLoading={isLoading}
          />
          
          <MetricCard
            title="Forecast Accuracy"
            value="94.2%"
            subtitle="Model confidence"
            icon={<TrendingUp size={24} />}
            color="secondary"
            trend={{ value: 2.1, direction: 'up' }}
            isLoading={isLoading}
          />
          
          <MetricCard
            title="Resource Gap"
            value={isLoading ? 0 : Math.round(Math.max(...forecastData.map(d => d.predicted)) * 0.15)}
            subtitle="Additional capacity needed"
            icon={<Calendar size={24} />}
            color="emergency"
            trend={{ value: 5.7, direction: 'up' }}
            isLoading={isLoading}
          />
        </motion.div>

        {/* Main Chart */}
        <motion.div
          className="demand-forecast__chart-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          <DemandChart
            data={forecastData}
            chartType={chartType}
            title={`${selectedDays}-Day Demand Forecast`}
            isLoading={isLoading}
            height={500}
          />
          
          {/* Flask API Chart Display */}
          {apiResponse?.forecast?.chart && (
            <div className="flask-chart-container">
              <h3 className="flask-chart-title">Server-Generated Chart</h3>
              <img 
                src={apiResponse.forecast.chart} 
                alt={`${chartType} chart generated by Flask backend`}
                className="flask-chart-image"
              />
              <div className="chart-controls">
                <label>
                  Model Type:
                  <select 
                    value={modelType} 
                    onChange={(e) => setModelType(e.target.value)}
                    className="control-select"
                  >
                    <option value="random_forest">Random Forest</option>
                    <option value="lstm">LSTM Neural Network</option>
                    <option value="arima">ARIMA</option>
                    <option value="linear_regression">Linear Regression</option>
                  </select>
                </label>
                
                <label>
                  Chart Type:
                  <select 
                    value={chartType} 
                    onChange={(e) => setChartType(e.target.value as 'line' | 'area' | 'confidence')}
                    className="control-select"
                  >
                    <option value="line">Line Chart</option>
                    <option value="area">Area Chart</option>
                    <option value="confidence">Confidence Bands</option>
                  </select>
                </label>
              </div>
            </div>
          )}
          
          {/* Error Display */}
          {error && (
            <div className="error-display">
              <AlertCircle size={24} className="error-icon" />
              <div className="error-content">
                <h3>Connection Error</h3>
                <p>{error}</p>
                <p className="error-suggestion">
                  Make sure the Flask backend is running at <code>http://localhost:5000</code>
                </p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Insights & Recommendations */}
        <motion.div
          className="demand-forecast__insights"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
        >
          <h2 className="insights__title">AI-Generated Insights</h2>
          
          <div className="insights__grid">
            <div className="insight-card insight-card--trend">
              <div className="insight-card__icon">
                <TrendingUp size={24} />
              </div>
              <div className="insight-card__content">
                <h3 className="insight-card__title">Increasing Trend</h3>
                <p className="insight-card__description">
                  Demand is expected to increase by 12.5% over the next 2 weeks due to seasonal factors.
                </p>
              </div>
            </div>
            
            <div className="insight-card insight-card--capacity">
              <div className="insight-card__icon">
                <AlertCircle size={24} />
              </div>
              <div className="insight-card__content">
                <h3 className="insight-card__title">Capacity Alert</h3>
                <p className="insight-card__description">
                  Peak demand may exceed current capacity on Days 18-22. Consider staffing adjustments.
                </p>
              </div>
            </div>
            
            <div className="insight-card insight-card--optimization">
              <div className="insight-card__icon">
                <Settings size={24} />
              </div>
              <div className="insight-card__content">
                <h3 className="insight-card__title">Optimization Opportunity</h3>
                <p className="insight-card__description">
                  Resource allocation efficiency can be improved by 8% with recommended schedule changes.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          className="demand-forecast__actions"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6 }}
        >
          <motion.button
            className="action-btn action-btn--primary"
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <Download size={20} />
            Export Forecast
          </motion.button>
          
          <motion.button
            className="action-btn action-btn--secondary"
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <Calendar size={20} />
            Schedule Planning
          </motion.button>
          
          <motion.button
            className="action-btn action-btn--outline"
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <Settings size={20} />
            Configure Model
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default DemandForecast;