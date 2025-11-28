import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Brush
} from 'recharts';
import { TrendingUp, BarChart3, Activity, Eye, Download, Settings } from 'lucide-react';
import './DemandChart.css';

interface ChartDataPoint {
  date: string;
  demand: number;
  predicted: number;
  confidence_upper: number;
  confidence_lower: number;
  actual?: number;
}

interface DemandChartProps {
  data: ChartDataPoint[];
  chartType: 'line' | 'area' | 'confidence';
  title: string;
  isLoading?: boolean;
  height?: number;
}

const DemandChart: React.FC<DemandChartProps> = ({
  data,
  chartType,
  title,
  isLoading = false,
  height = 400
}) => {
  const [selectedType, setSelectedType] = useState<'line' | 'area' | 'confidence'>(chartType);
  const [showDetails, setShowDetails] = useState(false);

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6
      }
    }
  };

  const chartVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.8,
        delay: 0.2
      }
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <motion.div
          className="chart-tooltip"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          <div className="chart-tooltip__header">
            <strong>{label}</strong>
          </div>
          <div className="chart-tooltip__content">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="chart-tooltip__item">
                <div 
                  className="chart-tooltip__color" 
                  style={{ backgroundColor: entry.color }}
                />
                <span className="chart-tooltip__label">{entry.name}:</span>
                <span className="chart-tooltip__value">{entry.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      );
    }
    return null;
  };

  const renderChart = () => {
    const commonProps = {
      data,
      margin: { top: 20, right: 30, left: 20, bottom: 5 }
    };

    switch (selectedType) {
      case 'area':
        return (
          <AreaChart {...commonProps}>
            <defs>
              <linearGradient id="demandGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2E86C1" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#2E86C1" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="predictedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#28B463" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#28B463" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ECF0F1" />
            <XAxis 
              dataKey="date" 
              stroke="#5D6D7E"
              fontSize={12}
              tickFormatter={(value) => {
                const date = new Date(value);
                return `${date.getMonth() + 1}/${date.getDate()}`;
              }}
            />
            <YAxis stroke="#5D6D7E" fontSize={12} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area
              type="monotone"
              dataKey="demand"
              stroke="#2E86C1"
              fillOpacity={1}
              fill="url(#demandGradient)"
              name="Actual Demand"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="predicted"
              stroke="#28B463"
              fillOpacity={1}
              fill="url(#predictedGradient)"
              name="Predicted Demand"
              strokeWidth={2}
              strokeDasharray="5 5"
            />
          </AreaChart>
        );

      case 'confidence':
        return (
          <AreaChart {...commonProps}>
            <defs>
              <linearGradient id="confidenceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F39C12" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#F39C12" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ECF0F1" />
            <XAxis 
              dataKey="date" 
              stroke="#5D6D7E"
              fontSize={12}
              tickFormatter={(value) => {
                const date = new Date(value);
                return `${date.getMonth() + 1}/${date.getDate()}`;
              }}
            />
            <YAxis stroke="#5D6D7E" fontSize={12} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            
            {/* Confidence Band */}
            <Area
              type="monotone"
              dataKey="confidence_upper"
              stroke="none"
              fill="url(#confidenceGradient)"
              name="Confidence Band"
              stackId="confidence"
            />
            <Area
              type="monotone"
              dataKey="confidence_lower"
              stroke="none"
              fill="url(#confidenceGradient)"
              name=""
              stackId="confidence"
            />
            
            {/* Main Lines */}
            <Line
              type="monotone"
              dataKey="demand"
              stroke="#2E86C1"
              strokeWidth={3}
              dot={{ fill: '#2E86C1', strokeWidth: 2, r: 4 }}
              name="Actual Demand"
            />
            <Line
              type="monotone"
              dataKey="predicted"
              stroke="#28B463"
              strokeWidth={2}
              strokeDasharray="8 4"
              dot={{ fill: '#28B463', strokeWidth: 2, r: 3 }}
              name="Predicted Demand"
            />
          </AreaChart>
        );

      default: // line
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ECF0F1" />
            <XAxis 
              dataKey="date" 
              stroke="#5D6D7E"
              fontSize={12}
              tickFormatter={(value) => {
                const date = new Date(value);
                return `${date.getMonth() + 1}/${date.getDate()}`;
              }}
            />
            <YAxis stroke="#5D6D7E" fontSize={12} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line
              type="monotone"
              dataKey="demand"
              stroke="#2E86C1"
              strokeWidth={3}
              dot={{ fill: '#2E86C1', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#2E86C1', strokeWidth: 2, fill: '#FFFFFF' }}
              name="Actual Demand"
            />
            <Line
              type="monotone"
              dataKey="predicted"
              stroke="#28B463"
              strokeWidth={2}
              strokeDasharray="8 4"
              dot={{ fill: '#28B463', strokeWidth: 2, r: 3 }}
              activeDot={{ r: 5, stroke: '#28B463', strokeWidth: 2, fill: '#FFFFFF' }}
              name="Predicted Demand"
            />
            <Brush 
              dataKey="date" 
              height={30} 
              stroke="#2E86C1"
              fill="rgba(46, 134, 193, 0.1)"
            />
          </LineChart>
        );
    }
  };

  if (isLoading) {
    return (
      <motion.div 
        className="demand-chart demand-chart--loading"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="demand-chart__loading">
          <div className="loading-spinner"></div>
          <p>Loading demand forecast...</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="demand-chart"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Chart Header */}
      <div className="demand-chart__header">
        <div className="demand-chart__title-section">
          <h3 className="demand-chart__title">{title}</h3>
          <p className="demand-chart__subtitle">
            Interactive demand forecasting with trend analysis
          </p>
        </div>

        <div className="demand-chart__controls">
          {/* Chart Type Selector */}
          <div className="chart-type-selector">
            <motion.button
              className={`chart-type-btn ${selectedType === 'line' ? 'chart-type-btn--active' : ''}`}
              onClick={() => setSelectedType('line')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <TrendingUp size={16} />
              Line
            </motion.button>
            <motion.button
              className={`chart-type-btn ${selectedType === 'area' ? 'chart-type-btn--active' : ''}`}
              onClick={() => setSelectedType('area')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <BarChart3 size={16} />
              Area
            </motion.button>
            <motion.button
              className={`chart-type-btn ${selectedType === 'confidence' ? 'chart-type-btn--active' : ''}`}
              onClick={() => setSelectedType('confidence')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Activity size={16} />
              Confidence
            </motion.button>
          </div>

          {/* Action Buttons */}
          <div className="chart-actions">
            <motion.button
              className="chart-action-btn"
              onClick={() => setShowDetails(!showDetails)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Eye size={16} />
            </motion.button>
            <motion.button
              className="chart-action-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Download size={16} />
            </motion.button>
            <motion.button
              className="chart-action-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Settings size={16} />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Chart Container */}
      <motion.div
        className="demand-chart__container"
        variants={chartVariants}
        initial="hidden"
        animate="visible"
      >
        <ResponsiveContainer width="100%" height={height}>
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedType}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              {renderChart()}
            </motion.div>
          </AnimatePresence>
        </ResponsiveContainer>
      </motion.div>

      {/* Chart Details */}
      <AnimatePresence>
        {showDetails && (
          <motion.div
            className="demand-chart__details"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="chart-stats">
              <div className="chart-stat">
                <div className="chart-stat__label">Average Demand</div>
                <div className="chart-stat__value">
                  {Math.round(data.reduce((sum, d) => sum + d.demand, 0) / data.length)}
                </div>
              </div>
              <div className="chart-stat">
                <div className="chart-stat__label">Peak Demand</div>
                <div className="chart-stat__value">
                  {Math.max(...data.map(d => d.demand))}
                </div>
              </div>
              <div className="chart-stat">
                <div className="chart-stat__label">Prediction Accuracy</div>
                <div className="chart-stat__value">94.2%</div>
              </div>
              <div className="chart-stat">
                <div className="chart-stat__label">Trend</div>
                <div className="chart-stat__value chart-stat__value--positive">+12.5%</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default DemandChart;