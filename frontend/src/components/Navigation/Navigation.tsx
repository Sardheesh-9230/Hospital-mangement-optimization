import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  Activity, 
  BarChart3, 
  Users, 
  Calendar, 
  Settings,
  Heart,
  Stethoscope,
  Building2,
  Shield,
  Menu,
  X,
  Server,
  ExternalLink,
  Zap
} from 'lucide-react';
import './Navigation.css';

interface NavigationProps {
  isOpen: boolean;
  onToggle: () => void;
}

const navigationItems = [
  {
    path: '/',
    label: 'Dashboard',
    icon: <Activity size={20} />,
    description: 'Overview & Metrics'
  },
  {
    path: '/demand-forecast',
    label: 'Demand Forecast',
    icon: <BarChart3 size={20} />,
    description: 'AI Predictions'
  },
  {
    path: '/staff-scheduling',
    label: 'Staff Scheduling',
    icon: <Users size={20} />,
    description: 'Team Management'
  },
  {
    path: '/resource-allocation',
    label: 'Resources',
    icon: <Building2 size={20} />,
    description: 'Asset Management'
  },
  {
    path: '/patient-flow',
    label: 'Patient Flow',
    icon: <Stethoscope size={20} />,
    description: 'Journey Tracking'
  },
  {
    path: '/analytics',
    label: 'Analytics',
    icon: <BarChart3 size={20} />,
    description: 'Advanced Reports'
  },
  {
    path: '/settings',
    label: 'Settings',
    icon: <Settings size={20} />,
    description: 'Configuration'
  }
];

const Navigation: React.FC<NavigationProps> = ({ isOpen, onToggle }) => {
  const location = useLocation();

  const [sparkStatus, setSparkStatus] = useState<'checking' | 'available' | 'unavailable'>('checking');
  const [sparkPort, setSparkPort] = useState<number | null>(null);

  // Check Spark UI availability through Flask API
  useEffect(() => {
    const checkSparkStatus = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/spark-ui');
        const data = await response.json();
        
        if (data.available && data.url) {
          // Extract port from URL
          const urlMatch = data.url.match(/:(\d+)/);
          if (urlMatch) {
            setSparkPort(parseInt(urlMatch[1]));
            setSparkStatus('available');
          }
        } else {
          setSparkStatus('unavailable');
        }
      } catch (error) {
        setSparkStatus('unavailable');
      }
    };

    checkSparkStatus();
    const interval = setInterval(checkSparkStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Horizontal Header Navigation */}
      <nav className="navigation">
        {/* Left Section - Logo */}
        <div className="navigation__left">
          <div className="navigation__logo">
            <Heart size={32} className="navigation__logo-icon" />
            <div className="navigation__logo-text">
              <div className="navigation__logo-title">Hospital</div>
              <div className="navigation__logo-subtitle">Optimization</div>
            </div>
          </div>
        </div>

        {/* Center Section - Navigation Items */}
        <div className="navigation__center">
          <div className="navigation__items">
            {navigationItems.map((item, index) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => 
                  `navigation__item ${isActive ? 'navigation__item--active' : ''}`
                }
              >
                <div className="navigation__item-icon">
                  {item.icon}
                </div>
                <div className="navigation__item-label">{item.label}</div>
              </NavLink>
            ))}
          </div>
        </div>

        {/* Right Section - Spark UI and System Status */}
        <div className="navigation__right">
          {/* Spark UI Button */}
          <a
            href={sparkStatus === 'available' && sparkPort ? `http://localhost:${sparkPort}` : 'http://localhost:5000'}
            target="_blank"
            rel="noopener noreferrer"
            className={`navigation__spark-button ${sparkStatus === 'checking' ? 'navigation__spark-button--loading' : ''}`}
            title={
              sparkStatus === 'checking' ? 'Checking Spark UI availability...' :
              sparkStatus === 'unavailable' ? 'Open Hospital Analytics Dashboard (Spark UI starting up)' : 
              'Open Spark UI Dashboard'
            }
          >
            <div className="navigation__spark-icon">
              <Zap size={18} />
            </div>
            <span className="navigation__spark-label">
              {sparkStatus === 'available' ? 'Spark UI' : 'Analytics'}
            </span>
            <div className={`navigation__spark-indicator navigation__spark-indicator--${sparkStatus}`}></div>
          </a>

          {/* Secondary Flask Dashboard Link (when Spark is available) */}
          {sparkStatus === 'available' && sparkPort && (
            <a
              href="http://localhost:5000"
              target="_blank"
              rel="noopener noreferrer"
              className="navigation__flask-link"
              title="Open Hospital Analytics Dashboard"
            >
              <Server size={16} />
            </a>
          )}

          {/* System Status */}
          <div className="navigation__system-status">
            <div className="navigation__status-indicator"></div>
            <span className="navigation__status-text">Online</span>
          </div>
        </div>
      </nav>




    </>
  );
};

export default Navigation;