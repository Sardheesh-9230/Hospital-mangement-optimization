"""
CSV Data Loader for Hospital Optimization System
==============================================

This module loads hospital data from CSV files instead of requiring Spark DataFrames.
It provides a simplified interface for the web application.
"""

import os
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
import logging

logger = logging.getLogger(__name__)

class CSVDataLoader:
    """
    Loads and manages hospital data from CSV files
    """
    
    def __init__(self, data_dir: Optional[str] = None):
        if data_dir is None:
            # Default to data/csv relative to the project root
            base_dir = os.path.dirname(os.path.dirname(__file__))
            data_dir = os.path.join(base_dir, "data", "csv")
        self.data_dir = data_dir
        self.data_cache = {}
        self.last_loaded = {}
        
    def load_all_data(self) -> Dict[str, pd.DataFrame]:
        """Load all CSV data files"""
        logger.info("Loading hospital data from CSV files...")
        
        csv_files = {
            'departments': 'departments.csv',
            'staff': 'staff.csv',
            'patients': 'patients.csv',
            'resources': 'resources.csv',
            'schedules': 'schedules.csv',
            'patient_flow': 'patient_flow.csv',
            'requirements': 'requirements.csv',
            'performance_metrics': 'performance_metrics.csv'
        }
        
        loaded_data = {}
        
        for key, filename in csv_files.items():
            file_path = os.path.join(self.data_dir, filename)
            
            if os.path.exists(file_path):
                try:
                    df = pd.read_csv(file_path)
                    loaded_data[key] = df
                    self.data_cache[key] = df
                    self.last_loaded[key] = datetime.now()
                    logger.info(f"Loaded {len(df)} records from {filename}")
                except Exception as e:
                    logger.error(f"Error loading {filename}: {e}")
                    loaded_data[key] = pd.DataFrame()
            else:
                logger.warning(f"File not found: {file_path}")
                loaded_data[key] = pd.DataFrame()
        
        logger.info(f"Successfully loaded {len(loaded_data)} data tables")
        return loaded_data
    
    def get_data(self, table_name: str) -> pd.DataFrame:
        """Get data for a specific table"""
        if table_name in self.data_cache:
            return self.data_cache[table_name].copy()
        
        # Try to load the file
        file_path = os.path.join(self.data_dir, f"{table_name}.csv")
        if os.path.exists(file_path):
            try:
                df = pd.read_csv(file_path)
                self.data_cache[table_name] = df
                return df.copy()
            except Exception as e:
                logger.error(f"Error loading {table_name}: {e}")
        
        return pd.DataFrame()
    
    def get_summary_stats(self) -> Dict[str, Any]:
        """Get summary statistics for all loaded data"""
        all_data = self.load_all_data()
        
        stats = {
            'total_tables': len(all_data),
            'total_records': sum(len(df) for df in all_data.values()),
            'tables': {}
        }
        
        for table_name, df in all_data.items():
            if not df.empty:
                stats['tables'][table_name] = {
                    'record_count': len(df),
                    'columns': list(df.columns),
                    'memory_usage_mb': round(df.memory_usage(deep=True).sum() / (1024 * 1024), 2)
                }
        
        return stats
    
    def get_dashboard_metrics(self) -> Dict[str, Any]:
        """Get comprehensive metrics for the dashboard"""
        try:
            all_data = self.load_all_data()
            
            # Department metrics
            departments_df = all_data.get('departments', pd.DataFrame())
            dept_count = len(departments_df) if not departments_df.empty else 0
            
            # Staff metrics
            staff_df = all_data.get('staff', pd.DataFrame())
            total_staff = len(staff_df) if not staff_df.empty else 0
            active_staff = len(staff_df[staff_df.get('is_active', True) == True]) if not staff_df.empty else 0
            
            # Patient metrics  
            patients_df = all_data.get('patients', pd.DataFrame())
            total_patients = len(patients_df) if not patients_df.empty else 0
            current_patients = len(patients_df[patients_df['discharge_date'].isna()]) if not patients_df.empty and 'discharge_date' in patients_df.columns else total_patients
            
            # Resource metrics
            resources_df = all_data.get('resources', pd.DataFrame())
            total_resources = len(resources_df) if not resources_df.empty else 0
            available_resources = len(resources_df[resources_df.get('status', 'Available') == 'Available']) if not resources_df.empty else 0
            
            # Performance metrics
            performance_df = all_data.get('performance_metrics', pd.DataFrame())
            avg_utilization = 0.75  # Default reasonable value
            avg_efficiency = 0.80   # Default reasonable value
            current_load = 0.65     # Default reasonable value
            
            if not performance_df.empty:
                if 'staff_utilization' in performance_df.columns:
                    avg_utilization = performance_df['staff_utilization'].mean()
                if 'efficiency_score' in performance_df.columns:
                    avg_efficiency = performance_df['efficiency_score'].mean()
            
            return {
                'departments': {
                    'total': dept_count,
                    'active': dept_count
                },
                'staff': {
                    'total': total_staff,
                    'active': active_staff
                },
                'patients': {
                    'total': total_patients,
                    'current_load': current_load
                },
                'resources': {
                    'total': total_resources,
                    'available': available_resources
                },
                'utilization': {
                    'average': avg_utilization
                },
                'efficiency': {
                    'overall': avg_efficiency
                },
                'last_updated': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error calculating dashboard metrics: {e}")
            return {
                'staff_count': 0,
                'patient_count': 0,
                'resource_count': 0,
                'avg_utilization': 0.0,
                'last_updated': datetime.now().isoformat()
            }
    
    def get_staff_distribution_chart(self) -> Dict[str, Any]:
        """Get data for staff distribution chart"""
        try:
            staff_df = self.get_data('staff')
            if staff_df.empty:
                return {'labels': [], 'values': []}
            
            # Group by role
            distribution = staff_df['role'].value_counts()
            
            return {
                'labels': distribution.index.tolist(),
                'values': distribution.values.tolist()
            }
            
        except Exception as e:
            logger.error(f"Error generating staff distribution chart: {e}")
            return {'labels': [], 'values': []}
    
    def get_resource_utilization_chart(self) -> Dict[str, Any]:
        """Get data for resource utilization chart"""
        try:
            resources_df = self.get_data('resources')
            if resources_df.empty:
                return {'labels': [], 'values': []}
            
            # Group by type and calculate average utilization
            if 'utilization_rate' in resources_df.columns:
                utilization = resources_df.groupby('type')['utilization_rate'].mean()
                
                return {
                    'labels': utilization.index.tolist(),
                    'values': (utilization * 100).round(1).tolist()
                }
            
            return {'labels': [], 'values': []}
            
        except Exception as e:
            logger.error(f"Error generating resource utilization chart: {e}")
            return {'labels': [], 'values': []}
    
    def optimize_staff_scheduling(self) -> Dict[str, Any]:
        """Simulate staff scheduling optimization"""
        try:
            staff_df = self.get_data('staff')
            requirements_df = self.get_data('requirements')
            
            if staff_df.empty:
                return {
                    'status': 'error',
                    'message': 'No staff data available'
                }
            
            # Simulate optimization results
            active_staff = staff_df[staff_df.get('is_active', True) == True]
            
            # Generate some sample optimized assignments
            assignments = []
            for _, staff in active_staff.head(20).iterrows():  # Limit to first 20 for demo
                assignment = {
                    'staff_id': staff['staff_id'],
                    'name': staff['name'],
                    'role': staff['role'],
                    'department': staff.get('department_id', 'Unknown'),
                    'shift_date': (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d'),
                    'shift_type': np.random.choice(['Morning', 'Evening', 'Night']),
                    'assignment_score': round(np.random.uniform(0.7, 1.0), 2),
                    'estimated_cost': round(np.random.uniform(200, 800), 2)
                }
                assignments.append(assignment)
            
            # Calculate metrics
            avg_score = np.mean([a['assignment_score'] for a in assignments]) if assignments else 0
            avg_cost = np.mean([a['estimated_cost'] for a in assignments]) if assignments else 0
            
            return {
                'fitness_score': round(avg_score * 1000, 2),  # Scale up for better display
                'coverage_rate': min(1.0, len(assignments) / 50),  # Assume 50 needed assignments
                'cost_efficiency': min(1.0, 1 - (avg_cost / 1000)),  # Inverse cost efficiency
                'staff_utilization': min(1.0, len(assignments) / len(active_staff)) if len(active_staff) > 0 else 0,
                'schedule': [
                    {
                        'staff_name': a['name'],
                        'department': a['department'],
                        'shift': f"{a['shift_date']} {a['shift_type']}"
                    } for a in assignments
                ],
                'status': 'success',
                'timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error in staff scheduling optimization: {e}")
            return {
                'status': 'error',
                'message': str(e)
            }
    
    def optimize_resource_allocation(self) -> Dict[str, Any]:
        """Simulate resource allocation optimization"""
        try:
            resources_df = self.get_data('resources')
            
            if resources_df.empty:
                return {
                    'status': 'error',
                    'message': 'No resource data available'
                }
            
            # Simulate optimization results
            available_resources = resources_df[resources_df.get('status', '') == 'Available']
            
            # Generate optimized allocations
            allocations = []
            for _, resource in available_resources.head(15).iterrows():  # Limit for demo
                allocation = {
                    'resource_id': resource['resource_id'],
                    'name': resource['name'],
                    'type': resource['type'],
                    'current_department': resource.get('department_id', 'Unknown'),
                    'recommended_department': np.random.choice(['Emergency', 'ICU', 'Surgery', 'Cardiology']),
                    'utilization_improvement': round(np.random.uniform(0.05, 0.3), 2),
                    'cost_savings': round(np.random.uniform(100, 2000), 2),
                    'priority': np.random.choice(['Low', 'Medium', 'High'])
                }
                allocations.append(allocation)
            
            # Calculate metrics
            total_cost = sum(a['cost_savings'] for a in allocations)
            avg_utilization = np.mean([a['utilization_improvement'] for a in allocations]) if allocations else 0
            
            return {
                'total_resources': len(allocations),
                'efficiency': min(1.0, avg_utilization * 3),  # Scale up efficiency
                'total_cost': total_cost,
                'unmet_demand': max(0, (50 - len(allocations)) / 50),  # Simulate unmet demand
                'avg_efficiency': min(1.0, avg_utilization * 2.5),
                'total_allocations': len(allocations),
                'optimization_score': min(100, (len(allocations) / 15) * 100),
                'allocations': [
                    {
                        'resource_name': a['name'],
                        'resource_type': a['type'],
                        'department': a['recommended_department'],
                        'utilization': a['utilization_improvement'],
                        'quantity': np.random.randint(1, 10)
                    } for a in allocations
                ],
                'status': 'success',
                'timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error in resource allocation optimization: {e}")
            return {
                'status': 'error',
                'message': str(e)
            }
    
    def get_performance_metrics(self) -> Dict[str, Any]:
        """Get performance metrics by department"""
        try:
            departments_df = self.get_data('departments')
            performance_df = self.get_data('performance_metrics')
            
            metrics = {}
            
            if not departments_df.empty:
                for _, dept in departments_df.iterrows():
                    dept_name = dept.get('name', f"Department_{dept.get('department_id', 'Unknown')}")
                    
                    # Simulate performance metrics
                    metrics[dept_name] = {
                        'efficiency': np.random.uniform(0.7, 0.95),
                        'utilization': np.random.uniform(0.6, 0.90),
                        'cost_per_hour': np.random.uniform(50, 200)
                    }
            else:
                # Default departments if no data
                default_depts = ['Emergency', 'ICU', 'Surgery', 'Cardiology', 'Pediatrics']
                for dept in default_depts:
                    metrics[dept] = {
                        'efficiency': np.random.uniform(0.7, 0.95),
                        'utilization': np.random.uniform(0.6, 0.90),
                        'cost_per_hour': np.random.uniform(50, 200)
                    }
            
            return metrics
            
        except Exception as e:
            logger.error(f"Error getting performance metrics: {e}")
            return {}
    
    def check_data_availability(self) -> Dict[str, bool]:
        """Check which data files are available"""
        required_files = [
            'departments.csv', 'staff.csv', 'patients.csv', 'resources.csv',
            'schedules.csv', 'patient_flow.csv', 'requirements.csv', 'performance_metrics.csv'
        ]
        
        availability = {}
        for filename in required_files:
            file_path = os.path.join(self.data_dir, filename)
            availability[filename] = os.path.exists(file_path)
        
        return availability