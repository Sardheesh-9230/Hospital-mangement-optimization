"""
Data models and schemas for Hospital Optimization System
======================================================

This module defines the data schemas and models used throughout the hospital optimization system.
"""

from pyspark.sql import types as T
from dataclasses import dataclass
from typing import List, Optional
from enum import Enum


class DepartmentType(Enum):
    """Enumeration of hospital departments"""
    EMERGENCY = "Emergency"
    ICU = "ICU"
    SURGERY = "Surgery"
    CARDIOLOGY = "Cardiology"
    PEDIATRICS = "Pediatrics"
    ONCOLOGY = "Oncology"
    ORTHOPEDICS = "Orthopedics"
    RADIOLOGY = "Radiology"
    LABORATORY = "Laboratory"
    PHARMACY = "Pharmacy"


class ShiftType(Enum):
    """Enumeration of shift types"""
    MORNING = "Morning"
    AFTERNOON = "Afternoon"
    NIGHT = "Night"
    WEEKEND = "Weekend"


class PriorityLevel(Enum):
    """Enumeration of priority levels"""
    LOW = 1
    MEDIUM = 2
    HIGH = 3
    CRITICAL = 4


class ResourceType(Enum):
    """Enumeration of resource types"""
    VENTILATOR = "Ventilator"
    MONITOR = "Monitor"
    INFUSION_PUMP = "Infusion_Pump"
    DEFIBRILLATOR = "Defibrillator"
    WHEELCHAIR = "Wheelchair"
    BED = "Bed"
    SURGICAL_EQUIPMENT = "Surgical_Equipment"
    DIAGNOSTIC_EQUIPMENT = "Diagnostic_Equipment"


# PySpark Schemas
class HospitalSchemas:
    """
    Collection of PySpark schemas for hospital data
    """
    
    @staticmethod
    def get_staff_schema():
        """Schema for staff data"""
        return T.StructType([
            T.StructField("staff_id", T.StringType(), False),
            T.StructField("name", T.StringType(), False),
            T.StructField("department", T.StringType(), False),
            T.StructField("position", T.StringType(), False),
            T.StructField("skills", T.StringType(), True),  # Comma-separated skills
            T.StructField("experience_years", T.IntegerType(), True),
            T.StructField("hourly_cost", T.DoubleType(), False),
            T.StructField("availability", T.StringType(), True),  # JSON string of availability
            T.StructField("max_hours_per_week", T.IntegerType(), False),
            T.StructField("certification_level", T.StringType(), True),
            T.StructField("hire_date", T.DateType(), True),
            T.StructField("performance_score", T.DoubleType(), True)
        ])
    
    @staticmethod
    def get_patient_schema() :
        """Schema for patient data"""
        return T.StructType([
            T.StructField("patient_id", T.StringType(), False),
            T.StructField("name", T.StringType(), False),
            T.StructField("age", T.IntegerType(), False),
            T.StructField("gender", T.StringType(), True),
            T.StructField("admission_date", T.TimestampType(), False),
            T.StructField("current_department", T.StringType(), False),
            T.StructField("diagnosis", T.StringType(), True),
            T.StructField("complexity_score", T.IntegerType(), False),  # 1-10 scale
            T.StructField("length_of_stay", T.IntegerType(), True),  # Days
            T.StructField("discharge_date", T.TimestampType(), True),
            T.StructField("treatment_plan", T.StringType(), True),
            T.StructField("insurance_type", T.StringType(), True),
            T.StructField("emergency_contact", T.StringType(), True),
            T.StructField("allergies", T.StringType(), True),
            T.StructField("vital_signs", T.StringType(), True)  # JSON string
        ])
    
    @staticmethod
    def get_resource_schema() :
        """Schema for resource data"""
        return T.StructType([
            T.StructField("resource_id", T.StringType(), False),
            T.StructField("resource_type", T.StringType(), False),
            T.StructField("resource_name", T.StringType(), False),
            T.StructField("department", T.StringType(), False),
            T.StructField("available_quantity", T.IntegerType(), False),
            T.StructField("total_quantity", T.IntegerType(), False),
            T.StructField("cost_per_hour", T.DoubleType(), True),
            T.StructField("maintenance_schedule", T.StringType(), True),
            T.StructField("last_maintenance", T.DateType(), True),
            T.StructField("status", T.StringType(), False),  # Active, Maintenance, Retired
            T.StructField("location", T.StringType(), True),
            T.StructField("purchase_date", T.DateType(), True),
            T.StructField("warranty_expiry", T.DateType(), True)
        ])
    
    @staticmethod
    def get_department_schema() :
        """Schema for department data"""
        return T.StructType([
            T.StructField("department_id", T.StringType(), False),
            T.StructField("department_name", T.StringType(), False),
            T.StructField("department_type", T.StringType(), False),
            T.StructField("max_capacity", T.IntegerType(), False),
            T.StructField("current_occupancy", T.IntegerType(), False),
            T.StructField("head_of_department", T.StringType(), True),
            T.StructField("location_floor", T.IntegerType(), True),
            T.StructField("location_wing", T.StringType(), True),
            T.StructField("operating_hours", T.StringType(), True),  # JSON string
            T.StructField("budget_allocation", T.DoubleType(), True),
            T.StructField("staff_count", T.IntegerType(), True),
            T.StructField("equipment_count", T.IntegerType(), True)
        ])
    
    @staticmethod
    def get_schedule_schema() :
        """Schema for schedule data"""
        return T.StructType([
            T.StructField("schedule_id", T.StringType(), False),
            T.StructField("staff_id", T.StringType(), False),
            T.StructField("department", T.StringType(), False),
            T.StructField("shift_date", T.DateType(), False),
            T.StructField("shift_type", T.StringType(), False),
            T.StructField("start_time", T.TimestampType(), False),
            T.StructField("end_time", T.TimestampType(), False),
            T.StructField("role", T.StringType(), True),
            T.StructField("overtime_hours", T.DoubleType(), True),
            T.StructField("break_duration", T.IntegerType(), True),  # Minutes
            T.StructField("assignment_priority", T.IntegerType(), True),
            T.StructField("created_date", T.TimestampType(), True),
            T.StructField("modified_date", T.TimestampType(), True)
        ])
    
    @staticmethod
    def get_equipment_schema() :
        """Schema for equipment data"""
        return T.StructType([
            T.StructField("equipment_id", T.StringType(), False),
            T.StructField("equipment_name", T.StringType(), False),
            T.StructField("equipment_type", T.StringType(), False),
            T.StructField("department", T.StringType(), False),
            T.StructField("manufacturer", T.StringType(), True),
            T.StructField("model", T.StringType(), True),
            T.StructField("serial_number", T.StringType(), True),
            T.StructField("purchase_date", T.DateType(), True),
            T.StructField("installation_date", T.DateType(), True),
            T.StructField("max_capacity_hours", T.DoubleType(), False),  # Hours per day
            T.StructField("current_status", T.StringType(), False),
            T.StructField("maintenance_cost", T.DoubleType(), True),
            T.StructField("operating_cost_per_hour", T.DoubleType(), True),
            T.StructField("location_room", T.StringType(), True),
            T.StructField("calibration_date", T.DateType(), True)
        ])
    
    @staticmethod
    def get_usage_log_schema() :
        """Schema for equipment usage logs"""
        return T.StructType([
            T.StructField("log_id", T.StringType(), False),
            T.StructField("equipment_id", T.StringType(), False),
            T.StructField("patient_id", T.StringType(), True),
            T.StructField("staff_id", T.StringType(), False),
            T.StructField("usage_date", T.DateType(), False),
            T.StructField("start_time", T.TimestampType(), False),
            T.StructField("end_time", T.TimestampType(), True),
            T.StructField("usage_hours", T.DoubleType(), False),
            T.StructField("usage_type", T.StringType(), True),  # Routine, Emergency, Maintenance
            T.StructField("efficiency_score", T.DoubleType(), True),
            T.StructField("maintenance_required", T.BooleanType(), True),
            T.StructField("notes", T.StringType(), True)
        ])
    
    @staticmethod
    def get_staffing_requirements_schema() :
        """Schema for staffing requirements"""
        return T.StructType([
            T.StructField("requirement_id", T.StringType(), False),
            T.StructField("department", T.StringType(), False),
            T.StructField("shift_date", T.DateType(), False),
            T.StructField("shift_type", T.StringType(), False),
            T.StructField("required_count", T.IntegerType(), False),
            T.StructField("required_skills", T.StringType(), True),  # Comma-separated
            T.StructField("minimum_experience", T.IntegerType(), True),
            T.StructField("priority", T.IntegerType(), False),
            T.StructField("overtime_approved", T.BooleanType(), True),
            T.StructField("budget_limit", T.DoubleType(), True),
            T.StructField("created_by", T.StringType(), True),
            T.StructField("created_date", T.TimestampType(), True)
        ])
    
    @staticmethod
    def get_patient_journey_schema() :
        """Schema for patient journey tracking"""
        return T.StructType([
            T.StructField("journey_id", T.StringType(), False),
            T.StructField("patient_id", T.StringType(), False),
            T.StructField("step_number", T.IntegerType(), False),
            T.StructField("department", T.StringType(), False),
            T.StructField("activity", T.StringType(), False),
            T.StructField("start_time", T.TimestampType(), False),
            T.StructField("end_time", T.TimestampType(), True),
            T.StructField("duration_minutes", T.IntegerType(), True),
            T.StructField("staff_involved", T.StringType(), True),  # Comma-separated staff IDs
            T.StructField("resources_used", T.StringType(), True),  # Comma-separated resource IDs
            T.StructField("cost", T.DoubleType(), True),
            T.StructField("outcome", T.StringType(), True),
            T.StructField("next_step", T.StringType(), True)
        ])
    
    @staticmethod
    def get_demand_forecast_schema() :
        """Schema for demand forecasting"""
        return T.StructType([
            T.StructField("forecast_id", T.StringType(), False),
            T.StructField("department", T.StringType(), False),
            T.StructField("resource_type", T.StringType(), False),
            T.StructField("forecast_date", T.DateType(), False),
            T.StructField("predicted_demand", T.DoubleType(), False),
            T.StructField("confidence_interval", T.DoubleType(), True),
            T.StructField("historical_average", T.DoubleType(), True),
            T.StructField("seasonal_factor", T.DoubleType(), True),
            T.StructField("trend_factor", T.DoubleType(), True),
            T.StructField("model_accuracy", T.DoubleType(), True),
            T.StructField("created_date", T.TimestampType(), True)
        ])


@dataclass
class OptimizationResult:
    """
    Data class for optimization results
    """
    optimization_type: str
    total_cost: float
    efficiency_score: float
    utilization_rate: float
    recommendations: List[str]
    constraints_satisfied: bool
    execution_time_seconds: float
    optimization_date: str


@dataclass
class StaffAssignment:
    """
    Data class for staff assignments
    """
    staff_id: str
    staff_name: str
    department: str
    shift_date: str
    shift_type: str
    assignment_score: float
    overtime_hours: float
    estimated_cost: float


@dataclass
class ResourceAllocation:
    """
    Data class for resource allocations
    """
    resource_id: str
    resource_type: str
    department: str
    allocated_quantity: int
    required_quantity: int
    allocation_efficiency: float
    cost_per_unit: float
    total_cost: float


@dataclass
class PerformanceMetrics:
    """
    Data class for performance metrics
    """
    metric_name: str
    current_value: float
    target_value: float
    performance_ratio: float
    trend: str  # 'improving', 'declining', 'stable'
    last_updated: str


class DataValidation:
    """
    Utility class for data validation
    """
    
    @staticmethod
    def validate_staff_data(df):
        """Validate staff data completeness and consistency"""
        validations = []
        
        # Check for required fields
        required_fields = ['staff_id', 'name', 'department', 'hourly_cost']
        for field in required_fields:
            null_count = df.filter(df[field].isNull()).count()
            if null_count > 0:
                validations.append(f"Found {null_count} null values in required field: {field}")
        
        # Check for reasonable hourly costs
        invalid_costs = df.filter((df.hourly_cost < 10) | (df.hourly_cost > 200)).count()
        if invalid_costs > 0:
            validations.append(f"Found {invalid_costs} records with unrealistic hourly costs")
        
        return validations
    
    @staticmethod
    def validate_patient_data(df):
        """Validate patient data completeness and consistency"""
        validations = []
        
        # Check for required fields
        required_fields = ['patient_id', 'name', 'admission_date', 'current_department']
        for field in required_fields:
            null_count = df.filter(df[field].isNull()).count()
            if null_count > 0:
                validations.append(f"Found {null_count} null values in required field: {field}")
        
        # Check for reasonable complexity scores
        invalid_complexity = df.filter((df.complexity_score < 1) | (df.complexity_score > 10)).count()
        if invalid_complexity > 0:
            validations.append(f"Found {invalid_complexity} records with invalid complexity scores")
        
        return validations
    
    @staticmethod
    def validate_resource_data(df):
        """Validate resource data completeness and consistency"""
        validations = []
        
        # Check for required fields
        required_fields = ['resource_id', 'resource_type', 'department', 'available_quantity']
        for field in required_fields:
            null_count = df.filter(df[field].isNull()).count()
            if null_count > 0:
                validations.append(f"Found {null_count} null values in required field: {field}")
        
        # Check for logical consistency
        invalid_quantities = df.filter(df.available_quantity > df.total_quantity).count()
        if invalid_quantities > 0:
            validations.append(f"Found {invalid_quantities} records where available > total quantity")
        
        return validations


# Default data templates for testing
class DataTemplates:
    """
    Templates for generating sample data
    """
    
    @staticmethod
    def get_sample_departments():
        """Sample department data"""
        return [
            ("DEPT001", "Emergency", "Emergency", 50, 35, "Dr. Smith", 1, "North", "24/7", 1000000.0, 25, 15),
            ("DEPT002", "ICU", "ICU", 30, 28, "Dr. Johnson", 2, "East", "24/7", 1500000.0, 35, 20),
            ("DEPT003", "Surgery", "Surgery", 20, 15, "Dr. Brown", 3, "South", "06:00-22:00", 2000000.0, 40, 25),
            ("DEPT004", "Cardiology", "Cardiology", 25, 20, "Dr. Davis", 2, "West", "08:00-18:00", 800000.0, 15, 10),
            ("DEPT005", "Pediatrics", "Pediatrics", 40, 30, "Dr. Wilson", 1, "North", "24/7", 600000.0, 20, 12)
        ]
    
    @staticmethod
    def get_sample_staff():
        """Sample staff data"""
        return [
            ("STF001", "John Doe", "Emergency", "Nurse", "Emergency Care,Triage", 5, 35.0, "24/7", 40, "RN", "2019-01-15", 4.2),
            ("STF002", "Jane Smith", "ICU", "Doctor", "Critical Care,Ventilator Management", 10, 85.0, "Weekdays", 50, "MD", "2015-03-20", 4.8),
            ("STF003", "Bob Johnson", "Surgery", "Surgeon", "General Surgery,Laparoscopy", 15, 120.0, "Mon-Fri", 60, "MD", "2010-07-01", 4.9),
            ("STF004", "Alice Brown", "Cardiology", "Cardiologist", "Cardiac Care,Catheterization", 12, 100.0, "Mon-Sat", 55, "MD", "2012-09-10", 4.7),
            ("STF005", "Charlie Wilson", "Pediatrics", "Pediatrician", "Child Care,Immunization", 8, 75.0, "Weekdays", 45, "MD", "2016-11-05", 4.5)
        ]
