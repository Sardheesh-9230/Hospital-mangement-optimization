"""
Hospital Optimization System using PySpark
==========================================

This module provides optimization solutions for hospital operations including:
- Resource allocation optimization
- Staff scheduling optimization
- Patient flow optimization
- Equipment utilization optimization
- Bed capacity optimization
"""

from pyspark.sql import SparkSession, DataFrame
from pyspark.sql import functions as F
from pyspark.sql import types as T
from pyspark.sql.window import Window
from pyspark.ml.feature import VectorAssembler
from pyspark.ml.clustering import KMeans
from pyspark.ml.regression import LinearRegression
import json
from typing import Dict, List, Tuple, Optional
from datetime import datetime, timedelta
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class HospitalOptimizer:
    """
    Main class for hospital optimization using PySpark
    """
    
    def __init__(self, app_name: str = "HospitalOptimizer", config_path: Optional[str] = None):
        """
        Initialize the Hospital Optimizer with Spark session
        
        Args:
            app_name: Name for the Spark application
            config_path: Path to configuration file
        """
        self.spark = SparkSession.builder \
            .appName(app_name) \
            .config("spark.sql.adaptive.enabled", "true") \
            .config("spark.sql.adaptive.coalescePartitions.enabled", "true") \
            .getOrCreate()
        
        self.spark.sparkContext.setLogLevel("WARN")
        
        # Load configuration if provided
        self.config = self._load_config(config_path) if config_path else self._default_config()
        
        logger.info(f"Hospital Optimizer initialized with Spark version: {self.spark.version}")
    
    def _load_config(self, config_path: str) -> Dict:
        """Load configuration from JSON file"""
        try:
            with open(config_path, 'r') as f:
                return json.load(f)
        except Exception as e:
            logger.error(f"Error loading config: {e}")
            return self._default_config()
    
    def _default_config(self) -> Dict:
        """Default configuration for hospital optimization"""
        return {
            "optimization": {
                "max_iterations": 100,
                "convergence_tolerance": 0.001,
                "staff_utilization_target": 0.8,
                "bed_utilization_target": 0.85,
                "equipment_utilization_target": 0.75
            },
            "constraints": {
                "max_shift_hours": 12,
                "min_rest_hours": 8,
                "max_consecutive_days": 7,
                "min_staff_per_department": 2
            },
            "weights": {
                "cost": 0.3,
                "patient_satisfaction": 0.4,
                "staff_satisfaction": 0.2,
                "efficiency": 0.1
            }
        }
    
    def optimize_staff_scheduling(self, staff_df: DataFrame, requirements_df: DataFrame) -> DataFrame:
        """
        Optimize staff scheduling based on requirements and constraints
        
        Args:
            staff_df: DataFrame with staff information (id, name, department, skills, availability)
            requirements_df: DataFrame with staffing requirements (department, shift, date, required_count, required_skills)
        
        Returns:
            DataFrame with optimized schedule
        """
        logger.info("Starting staff scheduling optimization...")
        
        # Join staff with requirements based on department and skills
        staff_expanded = staff_df.select(
            F.col("staff_id"),
            F.col("name"),
            F.col("department"),
            F.explode(F.split(F.col("skills"), ",")).alias("skill"),
            F.col("availability"),
            F.col("hourly_cost")
        )
        
        requirements_expanded = requirements_df.select(
            F.col("department"),
            F.col("shift_date"),
            F.col("shift_type"),
            F.explode(F.split(F.col("required_skills"), ",")).alias("required_skill"),
            F.col("required_count"),
            F.col("priority")
        )
        
        # Match staff to requirements
        matched_assignments = staff_expanded.join(
            requirements_expanded,
            (staff_expanded.department == requirements_expanded.department) &
            (staff_expanded.skill == requirements_expanded.required_skill),
            "inner"
        )
        
        # Calculate assignment scores based on multiple factors
        assignment_scores = matched_assignments.withColumn(
            "assignment_score",
            F.col("priority") * 0.5 + 
            (1.0 / F.col("hourly_cost")) * 0.3 +  # Lower cost is better
            F.rand() * 0.2  # Add some randomness for variety
        )
        
        # Rank assignments and select optimal ones
        window_spec = Window.partitionBy("department", "shift_date", "shift_type").orderBy(F.desc("assignment_score"))
        
        optimal_schedule = assignment_scores.withColumn(
            "rank",
            F.row_number().over(window_spec)
        ).filter(
            F.col("rank") <= F.col("required_count")
        ).select(
            F.col("staff_id"),
            F.col("name"),
            F.col("department"),
            F.col("shift_date"),
            F.col("shift_type"),
            F.col("assignment_score"),
            F.col("hourly_cost")
        )
        
        logger.info("Staff scheduling optimization completed")
        return optimal_schedule
    
    def optimize_resource_allocation(self, resources_df: DataFrame, demand_df: DataFrame) -> DataFrame:
        """
        Optimize resource allocation across departments
        
        Args:
            resources_df: DataFrame with available resources
            demand_df: DataFrame with resource demand by department
        
        Returns:
            DataFrame with optimal resource allocation
        """
        logger.info("Starting resource allocation optimization...")
        
        # Calculate total available resources
        total_resources = resources_df.groupBy("resource_type").agg(
            F.sum("available_quantity").alias("total_available")
        )
        
        # Calculate total demand
        total_demand = demand_df.groupBy("resource_type").agg(
            F.sum("required_quantity").alias("total_demand")
        )
        
        # Join resources and demand
        resource_demand = total_resources.join(total_demand, "resource_type", "inner")
        
        # Calculate allocation ratio
        allocation_ratios = resource_demand.withColumn(
            "allocation_ratio",
            F.when(F.col("total_demand") > F.col("total_available"), 
                 F.col("total_available") / F.col("total_demand"))
            .otherwise(F.lit(1.0))
        )
        
        # Apply allocation ratios to department demands
        optimal_allocation = demand_df.join(
            allocation_ratios.select("resource_type", "allocation_ratio"),
            "resource_type",
            "inner"
        ).withColumn(
            "allocated_quantity",
            (F.col("required_quantity") * F.col("allocation_ratio")).cast("integer")
        ).withColumn(
            "allocation_efficiency",
            F.col("allocated_quantity") / F.col("required_quantity")
        )
        
        logger.info("Resource allocation optimization completed")
        return optimal_allocation
    
    def optimize_patient_flow(self, patient_df: DataFrame, capacity_df: DataFrame) -> DataFrame:
        """
        Optimize patient flow through hospital departments
        
        Args:
            patient_df: DataFrame with patient information and journey
            capacity_df: DataFrame with department capacities
        
        Returns:
            DataFrame with optimized patient flow
        """
        logger.info("Starting patient flow optimization...")
        
        # Calculate current load by department
        current_load = patient_df.groupBy("current_department").agg(
            F.count("patient_id").alias("current_patients"),
            F.avg("length_of_stay").alias("avg_los"),
            F.sum("complexity_score").alias("total_complexity")
        )
        
        # Join with capacity information
        department_status = capacity_df.join(
            current_load,
            capacity_df.department == current_load.current_department,
            "left"
        ).fillna(0)
        
        # Calculate utilization and available capacity
        flow_optimization = department_status.withColumn(
            "utilization_rate",
            F.col("current_patients") / F.col("max_capacity")
        ).withColumn(
            "available_capacity",
            F.col("max_capacity") - F.col("current_patients")
        ).withColumn(
            "efficiency_score",
            F.col("current_patients") / (F.col("avg_los") + 1)  # +1 to avoid division by zero
        )
        
        # Identify bottlenecks and recommend transfers
        bottlenecks = flow_optimization.filter(F.col("utilization_rate") > 0.9)
        
        # Create patient flow recommendations
        patient_recommendations = patient_df.join(
            flow_optimization.select("department", "utilization_rate", "available_capacity"),
            patient_df.current_department == flow_optimization.department,
            "inner"
        ).withColumn(
            "transfer_priority",
            F.when(F.col("utilization_rate") > 0.9, F.lit("HIGH"))
            .when(F.col("utilization_rate") > 0.8, F.lit("MEDIUM"))
            .otherwise(F.lit("LOW"))
        )
        
        logger.info("Patient flow optimization completed")
        return patient_recommendations
    
    def analyze_equipment_utilization(self, equipment_df: DataFrame, usage_df: DataFrame) -> DataFrame:
        """
        Analyze and optimize equipment utilization
        
        Args:
            equipment_df: DataFrame with equipment information
            usage_df: DataFrame with equipment usage logs
        
        Returns:
            DataFrame with utilization analysis and recommendations
        """
        logger.info("Starting equipment utilization analysis...")
        
        # Calculate utilization metrics
        utilization_stats = usage_df.groupBy("equipment_id").agg(
            F.sum("usage_hours").alias("total_usage_hours"),
            F.count("usage_date").alias("usage_days"),
            F.avg("usage_hours").alias("avg_daily_usage"),
            F.max("usage_hours").alias("max_daily_usage")
        )
        
        # Join with equipment information
        equipment_analysis = equipment_df.join(utilization_stats, "equipment_id", "left") \
            .fillna(0) \
            .withColumn(
                "utilization_rate",
                F.col("total_usage_hours") / (F.col("usage_days") * 24)  # 24 hours per day
            ).withColumn(
                "efficiency_score",
                F.col("avg_daily_usage") / F.col("max_capacity_hours")
            ).withColumn(
                "recommendation",
                F.when(F.col("utilization_rate") < 0.3, F.lit("UNDERUTILIZED - Consider redistribution"))
                .when(F.col("utilization_rate") > 0.9, F.lit("OVERUTILIZED - Consider additional units"))
                .otherwise(F.lit("OPTIMAL"))
            )
        
        logger.info("Equipment utilization analysis completed")
        return equipment_analysis
    
    def predict_demand(self, historical_df: DataFrame, features: List[str]) -> DataFrame:
        """
        Predict future demand using machine learning
        
        Args:
            historical_df: Historical data for training
            features: List of feature columns to use for prediction
        
        Returns:
            DataFrame with demand predictions
        """
        logger.info("Starting demand prediction...")
        
        # Prepare features
        assembler = VectorAssembler(inputCols=features, outputCol="features")
        feature_data = assembler.transform(historical_df)
        
        # Train linear regression model
        lr = LinearRegression(featuresCol="features", labelCol="demand")
        model = lr.fit(feature_data)
        
        # Make predictions
        predictions = model.transform(feature_data)
        
        # Calculate prediction accuracy metrics
        predictions_with_metrics = predictions.withColumn(
            "prediction_error",
            F.abs(F.col("prediction") - F.col("demand"))
        ).withColumn(
            "accuracy_score",
            1 - (F.col("prediction_error") / (F.col("demand") + 1))
        )
        
        logger.info("Demand prediction completed")
        return predictions_with_metrics
    
    def generate_optimization_report(self, 
                                   schedule_df: DataFrame,
                                   allocation_df: DataFrame,
                                   flow_df: DataFrame,
                                   equipment_df: DataFrame) -> Dict:
        """
        Generate comprehensive optimization report
        
        Returns:
            Dictionary with optimization metrics and recommendations
        """
        logger.info("Generating optimization report...")
        
        report = {
            "timestamp": datetime.now().isoformat(),
            "summary": {},
            "recommendations": []
        }
        
        # Staff scheduling metrics
        if schedule_df:
            staff_metrics = schedule_df.agg(
                F.count("staff_id").alias("total_assignments"),
                F.avg("assignment_score").alias("avg_assignment_score"),
                F.sum("hourly_cost").alias("total_cost")
            ).collect()[0]
            
            report["summary"]["staffing"] = {
                "total_assignments": staff_metrics["total_assignments"],
                "average_assignment_score": staff_metrics["avg_assignment_score"],
                "total_cost": staff_metrics["total_cost"]
            }
        
        # Resource allocation metrics
        if allocation_df:
            resource_metrics = allocation_df.agg(
                F.avg("allocation_efficiency").alias("avg_efficiency"),
                F.count("resource_type").alias("total_allocations")
            ).collect()[0]
            
            report["summary"]["resources"] = {
                "average_efficiency": resource_metrics["avg_efficiency"],
                "total_allocations": resource_metrics["total_allocations"]
            }
        
        # Patient flow metrics
        if flow_df:
            flow_metrics = flow_df.agg(
                F.avg("utilization_rate").alias("avg_utilization"),
                F.sum("available_capacity").alias("total_available_capacity")
            ).collect()[0]
            
            report["summary"]["patient_flow"] = {
                "average_utilization": flow_metrics["avg_utilization"],
                "total_available_capacity": flow_metrics["total_available_capacity"]
            }
        
        # Equipment utilization metrics
        if equipment_df:
            equipment_metrics = equipment_df.agg(
                F.avg("utilization_rate").alias("avg_utilization"),
                F.avg("efficiency_score").alias("avg_efficiency")
            ).collect()[0]
            
            report["summary"]["equipment"] = {
                "average_utilization": equipment_metrics["avg_utilization"],
                "average_efficiency": equipment_metrics["avg_efficiency"]
            }
        
        # Generate recommendations
        report["recommendations"] = [
            "Implement real-time monitoring for continuous optimization",
            "Consider cross-training staff to improve scheduling flexibility",
            "Invest in predictive analytics for better demand forecasting",
            "Regular review and adjustment of optimization parameters"
        ]
        
        logger.info("Optimization report generated successfully")
        return report
    
    def save_results(self, df: DataFrame, output_path: str, format: str = "parquet"):
        """
        Save optimization results to specified format
        
        Args:
            df: DataFrame to save
            output_path: Path to save the results
            format: Output format (parquet, csv, json)
        """
        logger.info(f"Saving results to {output_path} in {format} format...")
        
        if format.lower() == "parquet":
            df.write.mode("overwrite").parquet(output_path)
        elif format.lower() == "csv":
            df.coalesce(1).write.mode("overwrite").option("header", "true").csv(output_path)
        elif format.lower() == "json":
            df.write.mode("overwrite").json(output_path)
        else:
            raise ValueError(f"Unsupported format: {format}")
        
        logger.info("Results saved successfully")
    
    def close(self):
        """Close Spark session"""
        if self.spark:
            self.spark.stop()
            logger.info("Spark session closed")


def main():
    """
    Main function demonstrating hospital optimization workflow
    """
    # Initialize optimizer
    optimizer = HospitalOptimizer("HospitalOptimizationDemo")
    
    try:
        # Example workflow would go here
        # This would typically load real data and run optimizations
        logger.info("Hospital Optimization System ready for use")
        
        # Example: Load sample data and run optimizations
        # staff_df = optimizer.spark.read.parquet("data/raw/staff.parquet")
        # requirements_df = optimizer.spark.read.parquet("data/raw/requirements.parquet")
        # optimal_schedule = optimizer.optimize_staff_scheduling(staff_df, requirements_df)
        # optimizer.save_results(optimal_schedule, "output/optimal_schedule")
        
    except Exception as e:
        logger.error(f"Error in main workflow: {e}")
        raise
    finally:
        optimizer.close()


if __name__ == "__main__":
    main()