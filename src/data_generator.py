"""
Synthetic Hospital Data Generator
===============================

This module generates realistic synthetic data for testing hospital optimization algorithms.
It creates data for staff, patients, resources, departments, schedules, and more.
"""

# Save built-in functions before PySpark imports
_round = round
_min = min
_max = max
_sum = sum

import random
import json
import math
from datetime import datetime, timedelta, date
from typing import List, Dict, Any, Tuple
from pyspark.sql import SparkSession, DataFrame
from pyspark.sql.types import *
from pyspark.sql.functions import *
import uuid
import numpy as np
from faker import Faker
from data_models import HospitalSchemas, DepartmentType, ShiftType, PriorityLevel, ResourceType
import logging

logger = logging.getLogger(__name__)
fake = Faker()


class HospitalDataGenerator:
    """
    Generates synthetic hospital data for testing and development
    """
    
    def __init__(self, spark: SparkSession, seed: int = 42):
        self.spark = spark
        self.seed = seed
        random.seed(seed)
        np.random.seed(seed)
        Faker.seed(seed)
        
        # Configuration for data generation
        self.departments = [dept.value for dept in DepartmentType]
        self.shift_types = [shift.value for shift in ShiftType]
        self.resource_types = [resource.value for resource in ResourceType]
        self.skills_pool = [
            "Emergency Care", "Critical Care", "Surgery", "Pediatrics", "Cardiology",
            "Radiology", "Laboratory", "Pharmacy", "Triage", "Ventilator Management",
            "Anesthesia", "Nursing", "Patient Care", "Medical Equipment", "Diagnostic",
            "Trauma Care", "Rehabilitation", "Mental Health", "Geriatrics", "Oncology"
        ]
        
    def generate_departments(self, count: int = 10) -> DataFrame:
        """Generate synthetic department data"""
        logger.info(f"Generating {count} department records...")
        
        departments_data = []
        for i in range(count):
            dept_name = random.choice(self.departments)
            dept_data = (
                f"DEPT{i+1:03d}",  # department_id
                dept_name,  # department_name
                dept_name,  # department_type
                random.randint(20, 100),  # max_capacity
                random.randint(10, 80),  # current_occupancy
                fake.name(),  # head_of_department
                random.randint(1, 5),  # location_floor
                random.choice(["North", "South", "East", "West", "Central"]),  # location_wing
                self._generate_operating_hours(),  # operating_hours
                random.uniform(500000, 3000000),  # budget_allocation
                random.randint(10, 50),  # staff_count
                random.randint(5, 30)  # equipment_count
            )
            departments_data.append(dept_data)
        
        return self.spark.createDataFrame(departments_data, HospitalSchemas.get_department_schema())
    
    def generate_staff(self, count: int = 200) -> DataFrame:
        """Generate synthetic staff data"""
        logger.info(f"Generating {count} staff records...")
        
        positions = ["Doctor", "Nurse", "Surgeon", "Specialist", "Technician", "Administrator"]
        certifications = ["MD", "RN", "BSN", "MSN", "PhD", "Specialist Cert", "Licensed Tech"]
        
        staff_data = []
        for i in range(count):
            department = random.choice(self.departments)
            position = random.choice(positions)
            
            # Generate skills based on department and position
            base_skills = random.sample(self.skills_pool, random.randint(2, 5))
            skills_str = ", ".join(base_skills)
            
            # Generate hourly cost based on position
            cost_ranges = {
                "Doctor": (80, 150),
                "Surgeon": (120, 200),
                "Specialist": (100, 180),
                "Nurse": (25, 60),
                "Technician": (20, 45),
                "Administrator": (30, 70)
            }
            min_cost, max_cost = cost_ranges.get(position, (25, 75))
            hourly_cost = random.uniform(min_cost, max_cost)
            
            # Generate availability (simplified as string description)
            availability_options = ["24/7", "Weekdays", "Weekends", "Mon-Fri", "Mon-Sat", "Night Shift"]
            availability = random.choice(availability_options)
            
            staff_record = (
                f"STF{i+1:03d}",  # staff_id
                fake.name(),  # name
                department,  # department
                position,  # position
                skills_str,  # skills
                random.randint(1, 20),  # experience_years
                _round(hourly_cost, 2),  # hourly_cost
                availability,  # availability
                random.randint(20, 60),  # max_hours_per_week
                random.choice(certifications),  # certification_level
                fake.date_between(start_date='-10y', end_date='today'),  # hire_date
                _round(random.uniform(3.0, 5.0), 1)  # performance_score
            )
            staff_data.append(staff_record)
        
        return self.spark.createDataFrame(staff_data, HospitalSchemas.get_staff_schema())
    
    def generate_patients(self, count: int = 500) -> DataFrame:
        """Generate synthetic patient data"""
        logger.info(f"Generating {count} patient records...")
        
        diagnoses = [
            "Pneumonia", "Diabetes", "Hypertension", "Heart Disease", "Stroke",
            "Cancer", "Appendicitis", "Fracture", "Infection", "Asthma",
            "COVID-19", "Flu", "Food Poisoning", "Chest Pain", "Abdominal Pain"
        ]
        
        insurance_types = ["Medicare", "Medicaid", "Private", "Uninsured", "Workers Comp"]
        
        patients_data = []
        for i in range(count):
            admission_date = fake.date_time_between(start_date='-30d', end_date='now')
            
            # Some patients have been discharged
            is_discharged = random.random() < 0.3
            discharge_date = None
            if is_discharged:
                discharge_date = admission_date + timedelta(days=random.randint(1, 14))
                current_dept = "DISCHARGED"  # Use string instead of None
            else:
                current_dept = random.choice(self.departments)
            
            # Generate vital signs as JSON
            vital_signs = json.dumps({
                "blood_pressure": f"{random.randint(90, 180)}/{random.randint(60, 120)}",
                "heart_rate": random.randint(60, 120),
                "temperature": _round(random.uniform(96.5, 102.0), 1),
                "oxygen_saturation": random.randint(92, 100)
            })
            
            patient_record = (
                f"PAT{i+1:04d}",  # patient_id
                fake.name(),  # name
                random.randint(1, 95),  # age
                random.choice(["M", "F", "Other"]),  # gender
                admission_date,  # admission_date
                current_dept,  # current_department
                random.choice(diagnoses),  # diagnosis
                random.randint(1, 10),  # complexity_score
                random.randint(1, 30) if not is_discharged else None,  # length_of_stay
                discharge_date,  # discharge_date
                f"Treatment plan for {random.choice(diagnoses)}",  # treatment_plan
                random.choice(insurance_types),  # insurance_type
                fake.phone_number(),  # emergency_contact
                random.choice(["None", "Penicillin", "Latex", "Shellfish", "None"]),  # allergies
                vital_signs  # vital_signs
            )
            patients_data.append(patient_record)
        
        return self.spark.createDataFrame(patients_data, HospitalSchemas.get_patient_schema())
    
    def generate_resources(self, count: int = 100) -> DataFrame:
        """Generate synthetic resource data"""
        logger.info(f"Generating {count} resource records...")
        
        statuses = ["Active", "Maintenance", "Retired"]
        
        resources_data = []
        for i in range(count):
            resource_type = random.choice(self.resource_types)
            department = random.choice(self.departments)
            
            # Generate quantities based on resource type
            if resource_type in ["Bed", "Wheelchair"]:
                total_qty = random.randint(10, 50)
            elif resource_type in ["Ventilator", "Monitor"]:
                total_qty = random.randint(5, 20)
            else:
                total_qty = random.randint(1, 10)
            
            available_qty = random.randint(0, total_qty)
            
            resource_record = (
                f"RES{i+1:03d}",  # resource_id
                resource_type,  # resource_type
                f"{resource_type} - {fake.word()}",  # resource_name
                department,  # department
                available_qty,  # available_quantity
                total_qty,  # total_quantity
                _round(random.uniform(10, 100), 2),  # cost_per_hour
                self._generate_maintenance_schedule(),  # maintenance_schedule
                fake.date_between(start_date='-90d', end_date='today'),  # last_maintenance
                random.choice(statuses),  # status
                f"Room {random.randint(100, 500)}",  # location
                fake.date_between(start_date='-5y', end_date='-1y'),  # purchase_date
                fake.date_between(start_date='today', end_date='+2y')  # warranty_expiry
            )
            resources_data.append(resource_record)
        
        return self.spark.createDataFrame(resources_data, HospitalSchemas.get_resource_schema())
    
    def generate_equipment(self, count: int = 150) -> DataFrame:
        """Generate synthetic equipment data"""
        logger.info(f"Generating {count} equipment records...")
        
        manufacturers = ["Philips", "GE Healthcare", "Siemens", "Medtronic", "Johnson & Johnson"]
        statuses = ["Operational", "Under Maintenance", "Calibration Required", "Out of Service"]
        
        equipment_data = []
        for i in range(count):
            equipment_type = random.choice(self.resource_types)
            
            equipment_record = (
                f"EQP{i+1:03d}",  # equipment_id
                f"{equipment_type} {fake.word()}",  # equipment_name
                equipment_type,  # equipment_type
                random.choice(self.departments),  # department
                random.choice(manufacturers),  # manufacturer
                f"Model-{random.randint(1000, 9999)}",  # model
                f"SN{random.randint(100000, 999999)}",  # serial_number
                fake.date_between(start_date='-3y', end_date='-1y'),  # purchase_date
                fake.date_between(start_date='-1y', end_date='today'),  # installation_date
                _round(random.uniform(8, 24), 1),  # max_capacity_hours
                random.choice(statuses),  # current_status
                _round(random.uniform(1000, 10000), 2),  # maintenance_cost
                _round(random.uniform(50, 500), 2),  # operating_cost_per_hour
                f"Room {random.randint(100, 500)}",  # location_room
                fake.date_between(start_date='-30d', end_date='today')  # calibration_date
            )
            equipment_data.append(equipment_record)
        
        return self.spark.createDataFrame(equipment_data, HospitalSchemas.get_equipment_schema())
    
    def generate_schedules(self, staff_df: DataFrame, days: int = 30) -> DataFrame:
        """Generate synthetic schedule data"""
        logger.info(f"Generating schedules for {days} days...")
        
        try:
            staff_list = [row.staff_id for row in staff_df.select("staff_id").collect()]
        except Exception as e:
            logger.error(f"Failed to collect staff data: {e}")
            # Fallback: use a default staff list if Spark operations fail
            staff_list = [f"STAFF_{i:03d}" for i in range(1, 51)]  # Generate 50 default staff IDs
        
        schedules_data = []
        
        start_date = datetime.now().date()
        
        for day in range(days):
            current_date = start_date + timedelta(days=day)
            
            # Generate schedules for each shift
            for shift_type in self.shift_types:
                # Randomly assign staff to shifts
                shift_staff = random.sample(staff_list, random.randint(5, 15))
                
                for staff_id in shift_staff:
                    # Get staff department from original dataframe
                    staff_row = staff_df.filter(staff_df.staff_id == staff_id).first()
                    if staff_row:
                        department = staff_row.department
                        
                        # Generate shift times
                        start_time, end_time = self._generate_shift_times(shift_type, current_date)
                        
                        schedule_record = (
                            f"SCH{len(schedules_data)+1:04d}",  # schedule_id
                            staff_id,  # staff_id
                            department,  # department
                            current_date,  # shift_date
                            shift_type,  # shift_type
                            start_time,  # start_time
                            end_time,  # end_time
                            staff_row.position,  # role
                            _round(random.uniform(0, 4), 2) if random.random() < 0.2 else 0.0,  # overtime_hours
                            random.randint(30, 60),  # break_duration
                            random.randint(1, 5),  # assignment_priority
                            datetime.now(),  # created_date
                            datetime.now()  # modified_date
                        )
                        schedules_data.append(schedule_record)
        
        return self.spark.createDataFrame(schedules_data, HospitalSchemas.get_schedule_schema())
    
    def generate_staffing_requirements(self, departments_df: DataFrame, days: int = 30) -> DataFrame:
        """Generate synthetic staffing requirements"""
        logger.info(f"Generating staffing requirements for {days} days...")
        
        dept_list = [row.department_name for row in departments_df.select("department_name").collect()]
        requirements_data = []
        
        start_date = datetime.now().date()
        
        for day in range(days):
            current_date = start_date + timedelta(days=day)
            
            for department in dept_list:
                for shift_type in self.shift_types:
                    # Generate requirements based on department and shift
                    base_requirement = self._get_base_staffing_requirement(department, shift_type)
                    
                    # Add some randomness
                    required_count = _max(1, base_requirement + random.randint(-2, 3))
                    
                    # Generate required skills
                    dept_skills = self._get_department_skills(department)
                    required_skills = ", ".join(random.sample(dept_skills, _min(3, len(dept_skills))))
                    
                    requirement_record = (
                        f"REQ{len(requirements_data)+1:04d}",  # requirement_id
                        department,  # department
                        current_date,  # shift_date
                        shift_type,  # shift_type
                        required_count,  # required_count
                        required_skills,  # required_skills
                        random.randint(1, 5),  # minimum_experience
                        random.randint(1, 4),  # priority
                        random.choice([True, False]),  # overtime_approved
                        random.uniform(5000, 15000),  # budget_limit
                        "System",  # created_by
                        datetime.now()  # created_date
                    )
                    requirements_data.append(requirement_record)
        
        return self.spark.createDataFrame(requirements_data, HospitalSchemas.get_staffing_requirements_schema())
    
    def generate_usage_logs(self, equipment_df: DataFrame, days: int = 30) -> DataFrame:
        """Generate synthetic equipment usage logs"""
        logger.info(f"Generating equipment usage logs for {days} days...")
        
        equipment_list = [row.equipment_id for row in equipment_df.select("equipment_id").collect()]
        usage_data = []
        
        start_date = datetime.now().date() - timedelta(days=days)
        
        for day in range(days):
            current_date = start_date + timedelta(days=day)
            
            # Each equipment has a chance to be used each day
            for equipment_id in equipment_list:
                if random.random() < 0.7:  # 70% chance of daily usage
                    # Generate multiple usage sessions per day
                    sessions = random.randint(1, 5)
                    
                    for session in range(sessions):
                        start_time = datetime.combine(
                            current_date, 
                            fake.time_object()
                        )
                        
                        usage_hours = _round(random.uniform(0.5, 8), 2)
                        end_time = start_time + timedelta(hours=usage_hours)
                        
                        usage_record = (
                            f"LOG{len(usage_data)+1:05d}",  # log_id
                            equipment_id,  # equipment_id
                            f"PAT{random.randint(1, 500):04d}" if random.random() < 0.8 else None,  # patient_id
                            f"STF{random.randint(1, 200):03d}",  # staff_id
                            current_date,  # usage_date
                            start_time,  # start_time
                            end_time,  # end_time
                            usage_hours,  # usage_hours
                            random.choice(["Routine", "Emergency", "Maintenance"]),  # usage_type
                            _round(random.uniform(0.7, 1.0), 2),  # efficiency_score
                            random.choice([True, False]) if random.random() < 0.1 else False,  # maintenance_required
                            fake.text(max_nb_chars=200) if random.random() < 0.3 else None  # notes
                        )
                        usage_data.append(usage_record)
        
        return self.spark.createDataFrame(usage_data, HospitalSchemas.get_usage_log_schema())
    
    def generate_patient_journey(self, patient_df: DataFrame) -> DataFrame:
        """Generate synthetic patient journey data"""
        logger.info("Generating patient journey data...")
        
        patient_list = [row.patient_id for row in patient_df.select("patient_id").collect()]
        journey_data = []
        
        journey_steps = [
            "Registration", "Triage", "Initial Assessment", "Diagnostic Tests",
            "Treatment", "Monitoring", "Consultation", "Discharge Planning", "Discharge"
        ]
        
        for patient_id in patient_list:
            # Generate journey steps for each patient
            num_steps = random.randint(3, len(journey_steps))
            patient_steps = random.sample(journey_steps, num_steps)
            patient_steps.sort(key=lambda x: journey_steps.index(x))  # Keep logical order
            
            current_time = fake.date_time_between(start_date='-30d', end_date='now')
            
            for i, step in enumerate(patient_steps):
                duration = random.randint(15, 240)  # 15 minutes to 4 hours
                end_time = current_time + timedelta(minutes=duration)
                
                journey_record = (
                    f"JRN{len(journey_data)+1:05d}",  # journey_id
                    patient_id,  # patient_id
                    i + 1,  # step_number
                    random.choice(self.departments),  # department
                    step,  # activity
                    current_time,  # start_time
                    end_time,  # end_time
                    duration,  # duration_minutes
                    f"STF{random.randint(1, 200):03d}",  # staff_involved
                    f"RES{random.randint(1, 100):03d}" if random.random() < 0.5 else None,  # resources_used
                    _round(random.uniform(100, 2000), 2),  # cost
                    random.choice(["Completed", "In Progress", "Pending"]),  # outcome
                    patient_steps[i + 1] if i + 1 < len(patient_steps) else "Discharge"  # next_step
                )
                journey_data.append(journey_record)
                
                current_time = end_time + timedelta(minutes=random.randint(5, 60))  # Gap between steps
        
        return self.spark.createDataFrame(journey_data, HospitalSchemas.get_patient_journey_schema())
    
    def generate_demand_forecast(self, departments_df: DataFrame, days_ahead: int = 90) -> DataFrame:
        """Generate synthetic demand forecast data"""
        logger.info(f"Generating demand forecasts for {days_ahead} days ahead...")
        
        dept_list = [row.department_name for row in departments_df.select("department_name").collect()]
        forecast_data = []
        
        start_date = datetime.now().date()
        
        for day in range(days_ahead):
            forecast_date = start_date + timedelta(days=day)
            
            for department in dept_list:
                for resource_type in self.resource_types[:5]:  # Limit to first 5 resource types
                    # Generate base demand with seasonal and trend factors
                    base_demand = random.uniform(10, 100)
                    
                    # Add seasonal variation
                    seasonal_factor = 1 + 0.2 * math.sin(2 * math.pi * day / 365)
                    
                    # Add trend
                    trend_factor = 1 + 0.001 * day  # Slight upward trend
                    
                    predicted_demand = base_demand * seasonal_factor * trend_factor
                    
                    forecast_record = (
                        f"FCT{len(forecast_data)+1:05d}",  # forecast_id
                        department,  # department
                        resource_type,  # resource_type
                        forecast_date,  # forecast_date
                        _round(predicted_demand, 2),  # predicted_demand
                        _round(random.uniform(0.8, 0.95), 2),  # confidence_interval
                        _round(base_demand, 2),  # historical_average
                        _round(seasonal_factor, 2),  # seasonal_factor
                        _round(trend_factor, 3),  # trend_factor
                        _round(random.uniform(0.85, 0.98), 2),  # model_accuracy
                        datetime.now()  # created_date
                    )
                    forecast_data.append(forecast_record)
        
        return self.spark.createDataFrame(forecast_data, HospitalSchemas.get_demand_forecast_schema())
    
    def _generate_operating_hours(self) -> str:
        """Generate operating hours as JSON string"""
        options = [
            {"weekdays": "06:00-22:00", "weekends": "08:00-20:00"},
            {"all_days": "24/7"},
            {"weekdays": "08:00-18:00", "weekends": "10:00-16:00"},
            {"weekdays": "07:00-19:00", "weekends": "closed"}
        ]
        return json.dumps(random.choice(options))
    
    def _generate_maintenance_schedule(self) -> str:
        """Generate maintenance schedule as string"""
        schedules = [
            "Weekly", "Bi-weekly", "Monthly", "Quarterly", 
            "Semi-annual", "Annual", "As needed"
        ]
        return random.choice(schedules)
    
    def _generate_shift_times(self, shift_type: str, shift_date: date) -> Tuple[datetime, datetime]:
        """Generate start and end times for a shift"""
        shift_times = {
            "Morning": (7, 15),   # 7 AM - 3 PM
            "Afternoon": (15, 23), # 3 PM - 11 PM
            "Night": (23, 7),     # 11 PM - 7 AM
            "Weekend": (8, 20)    # 8 AM - 8 PM
        }
        
        start_hour, end_hour = shift_times.get(shift_type, (8, 16))
        
        start_time = datetime.combine(shift_date, datetime.min.time()) + timedelta(hours=start_hour)
        
        if end_hour < start_hour:  # Night shift crosses midnight
            end_time = datetime.combine(shift_date + timedelta(days=1), datetime.min.time()) + timedelta(hours=end_hour)
        else:
            end_time = datetime.combine(shift_date, datetime.min.time()) + timedelta(hours=end_hour)
        
        return start_time, end_time
    
    def _get_base_staffing_requirement(self, department: str, shift_type: str) -> int:
        """Get base staffing requirement based on department and shift"""
        base_requirements = {
            "Emergency": {"Morning": 8, "Afternoon": 10, "Night": 6, "Weekend": 7},
            "ICU": {"Morning": 12, "Afternoon": 10, "Night": 8, "Weekend": 9},
            "Surgery": {"Morning": 15, "Afternoon": 12, "Night": 4, "Weekend": 8},
            "Cardiology": {"Morning": 6, "Afternoon": 5, "Night": 3, "Weekend": 4},
            "Pediatrics": {"Morning": 8, "Afternoon": 6, "Night": 4, "Weekend": 5}
        }
        
        dept_reqs = base_requirements.get(department, {"Morning": 5, "Afternoon": 5, "Night": 3, "Weekend": 4})
        return dept_reqs.get(shift_type, 4)
    
    def _get_department_skills(self, department: str) -> List[str]:
        """Get relevant skills for a department"""
        dept_skills = {
            "Emergency": ["Emergency Care", "Triage", "Trauma Care", "Critical Care"],
            "ICU": ["Critical Care", "Ventilator Management", "Patient Care", "Medical Equipment"],
            "Surgery": ["Surgery", "Anesthesia", "Surgical Equipment", "Patient Care"],
            "Cardiology": ["Cardiology", "Critical Care", "Diagnostic", "Patient Care"],
            "Pediatrics": ["Pediatrics", "Patient Care", "Medical Equipment", "Emergency Care"],
            "Radiology": ["Radiology", "Diagnostic", "Medical Equipment", "Patient Care"],
            "Laboratory": ["Laboratory", "Diagnostic", "Medical Equipment", "Patient Care"]
        }
        
        return dept_skills.get(department, ["Patient Care", "Medical Equipment", "Nursing"])
    
    def generate_complete_dataset(self, 
                                staff_count: int = 200,
                                patient_count: int = 500,
                                equipment_count: int = 150,
                                days: int = 30) -> Dict[str, DataFrame]:
        """Generate a complete dataset for hospital optimization"""
        logger.info("Generating complete hospital dataset...")
        
        # Generate all data tables
        departments_df = self.generate_departments(10)
        staff_df = self.generate_staff(staff_count)
        patients_df = self.generate_patients(patient_count)
        resources_df = self.generate_resources(100)
        equipment_df = self.generate_equipment(equipment_count)
        schedules_df = self.generate_schedules(staff_df, days)
        requirements_df = self.generate_staffing_requirements(departments_df, days)
        usage_logs_df = self.generate_usage_logs(equipment_df, days)
        patient_journey_df = self.generate_patient_journey(patients_df)
        demand_forecast_df = self.generate_demand_forecast(departments_df, 90)
        
        dataset = {
            "departments": departments_df,
            "staff": staff_df,
            "patients": patients_df,
            "resources": resources_df,
            "equipment": equipment_df,
            "schedules": schedules_df,
            "requirements": requirements_df,
            "usage_logs": usage_logs_df,
            "patient_journey": patient_journey_df,
            "demand_forecast": demand_forecast_df
        }
        
        logger.info("Complete hospital dataset generated successfully")
        return dataset
    
    def save_dataset(self, dataset: Dict[str, DataFrame], output_path: str, format: str = "parquet"):
        """Save generated dataset to files"""
        logger.info(f"Saving dataset to {output_path} in {format} format...")
        
        for table_name, df in dataset.items():
            table_path = f"{output_path}/{table_name}"
            
            if format.lower() == "parquet":
                df.write.mode("overwrite").parquet(table_path)
            elif format.lower() == "csv":
                df.coalesce(1).write.mode("overwrite").option("header", "true").csv(table_path)
            elif format.lower() == "json":
                df.write.mode("overwrite").json(table_path)
            else:
                raise ValueError(f"Unsupported format: {format}")
        
        logger.info("Dataset saved successfully")


def main():
    """Main function to generate sample data"""
    # Initialize Spark
    spark = SparkSession.builder \
        .appName("HospitalDataGenerator") \
        .config("spark.sql.adaptive.enabled", "true") \
        .getOrCreate()
    
    try:
        # Generate data
        generator = HospitalDataGenerator(spark)
        dataset = generator.generate_complete_dataset()
        
        # Save to parquet files
        generator.save_dataset(dataset, "data/raw")
        
        # Print summary
        print("\nGenerated Dataset Summary:")
        print("=" * 50)
        for table_name, df in dataset.items():
            count = df.count()
            print(f"{table_name.capitalize()}: {count:,} records")
        
    finally:
        spark.stop()


if __name__ == "__main__":
    main()
