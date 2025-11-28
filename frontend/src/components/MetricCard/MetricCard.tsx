import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import './MetricCard.css';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color: 'primary' | 'secondary' | 'emergency' | 'warning' | 'success';
  trend?: {
    value: number;
    direction: 'up' | 'down';
  };
  isLoading?: boolean;
  onClick?: () => void;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  color,
  trend,
  isLoading = false,
  onClick
}) => {
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.5
      }
    },
    hover: {
      scale: 1.02,
      transition: {
        duration: 0.2
      }
    }
  };

  const iconVariants = {
    initial: { scale: 1, rotate: 0 },
    hover: { 
      scale: 1.1, 
      rotate: 5,
      transition: { duration: 0.2 }
    }
  };

  const getTrendIcon = () => {
    if (!trend) return null;
    return trend.direction === 'up' ? <TrendingUp size={16} /> : <TrendingUp size={16} style={{ transform: 'rotate(180deg)' }} />;
  };

  if (isLoading) {
    return (
      <motion.div 
        className={`metric-card metric-card--loading`}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="metric-card__loading">
          <div className="loading-spinner"></div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`metric-card metric-card--${color} ${onClick ? 'metric-card--clickable' : ''}`}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      onClick={onClick}
    >
      <div className="metric-card__header">
        <motion.div 
          className="metric-card__icon"
          variants={iconVariants}
          initial="initial"
          whileHover="hover"
        >
          {icon}
        </motion.div>
        {trend && (
          <div className={`metric-card__trend metric-card__trend--${trend.direction}`}>
            {getTrendIcon()}
            <span>{Math.abs(trend.value)}%</span>
          </div>
        )}
      </div>
      
      <div className="metric-card__content">
        <motion.div 
          className="metric-card__value"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.3 }}
        >
          {value}
        </motion.div>
        
        <div className="metric-card__title">{title}</div>
        
        {subtitle && (
          <div className="metric-card__subtitle">{subtitle}</div>
        )}
      </div>
      
      <div className="metric-card__pulse"></div>
    </motion.div>
  );
};

export default MetricCard;