import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navigation from './components/Navigation/Navigation';
import Dashboard from './components/Dashboard/Dashboard';
import DemandForecast from './pages/DemandForecast/DemandForecast';
import StaffScheduling from './pages/StaffScheduling/StaffScheduling';
import ResourceAllocation from './pages/ResourceAllocation/ResourceAllocation';
import PatientFlow from './pages/PatientFlow/PatientFlow';
import Analytics from './pages/Analytics/Analytics';
import Settings from './pages/Settings/Settings';
import './styles/globals.css';
import './App.css';

function App() {
  const [navigationOpen, setNavigationOpen] = useState(false);

  const toggleNavigation = () => {
    setNavigationOpen(!navigationOpen);
  };

  const pageVariants = {
    initial: { 
      opacity: 0, 
      x: -20,
      scale: 0.98
    },
    in: { 
      opacity: 1, 
      x: 0,
      scale: 1
    },
    out: { 
      opacity: 0, 
      x: 20,
      scale: 0.98
    }
  };

  const pageTransition = {
    duration: 0.4
  };

  return (
    <Router>
      <div className="app">
        <Navigation 
          isOpen={navigationOpen} 
          onToggle={toggleNavigation} 
        />
        
        <main className="app__main">
          <AnimatePresence mode="wait">
            <Routes>
              <Route 
                path="/" 
                element={
                  <motion.div
                    key="dashboard"
                    initial="initial"
                    animate="in"
                    exit="out"
                    variants={pageVariants}
                    transition={pageTransition}
                  >
                    <Dashboard />
                  </motion.div>
                } 
              />
              <Route 
                path="/demand-forecast" 
                element={
                  <motion.div
                    key="demand-forecast"
                    initial="initial"
                    animate="in"
                    exit="out"
                    variants={pageVariants}
                    transition={pageTransition}
                  >
                    <DemandForecast />
                  </motion.div>
                } 
              />
              <Route 
                path="/staff-scheduling" 
                element={
                  <motion.div
                    key="staff-scheduling"
                    initial="initial"
                    animate="in"
                    exit="out"
                    variants={pageVariants}
                    transition={pageTransition}
                  >
                    <StaffScheduling />
                  </motion.div>
                } 
              />
              <Route 
                path="/resource-allocation" 
                element={
                  <motion.div
                    key="resource-allocation"
                    initial="initial"
                    animate="in"
                    exit="out"
                    variants={pageVariants}
                    transition={pageTransition}
                  >
                    <ResourceAllocation />
                  </motion.div>
                } 
              />
              <Route 
                path="/patient-flow" 
                element={
                  <motion.div
                    key="patient-flow"
                    initial="initial"
                    animate="in"
                    exit="out"
                    variants={pageVariants}
                    transition={pageTransition}
                  >
                    <PatientFlow />
                  </motion.div>
                } 
              />
              <Route 
                path="/analytics" 
                element={
                  <motion.div
                    key="analytics"
                    initial="initial"
                    animate="in"
                    exit="out"
                    variants={pageVariants}
                    transition={pageTransition}
                  >
                    <Analytics />
                  </motion.div>
                } 
              />
              <Route 
                path="/settings" 
                element={
                  <motion.div
                    key="settings"
                    initial="initial"
                    animate="in"
                    exit="out"
                    variants={pageVariants}
                    transition={pageTransition}
                  >
                    <Settings />
                  </motion.div>
                } 
              />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </Router>
  );
}

export default App;
