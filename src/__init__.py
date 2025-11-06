# Hospital Optimization System - Package Initialization

"""
Hospital Optimization System using PySpark

This package provides comprehensive optimization solutions for hospital operations including:
- Staff scheduling optimization using genetic algorithms
- Resource allocation optimization using simulated annealing
- Patient flow analysis and capacity planning
- Demand forecasting using machine learning
- Performance monitoring and reporting

Main Components:
- HospitalOptimizer: Main optimization engine
- OptimizationOrchestrator: Coordinates multiple optimization algorithms
- HospitalDataGenerator: Generates synthetic hospital data for testing
- Data models and schemas for hospital operations

Usage:
    from src.hospital_optimizer import HospitalOptimizer
    optimizer = HospitalOptimizer("MyHospital")
    results = optimizer.optimize_staff_scheduling(staff_df, requirements_df)
"""

__version__ = "1.0.0"
__author__ = "Hospital Optimization Team"
__email__ = "optimization@hospital.com"

# Import main classes for easy access
from .hospital_optimizer import HospitalOptimizer
from .optimization_algorithms import OptimizationOrchestrator, GeneticAlgorithmScheduler
from .data_generator import HospitalDataGenerator
from .data_models import HospitalSchemas, DataValidation

__all__ = [
    'HospitalOptimizer',
    'OptimizationOrchestrator',
    'GeneticAlgorithmScheduler',
    'HospitalDataGenerator',
    'HospitalSchemas',
    'DataValidation'
]