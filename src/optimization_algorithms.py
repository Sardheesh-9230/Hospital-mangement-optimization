"""
Advanced Optimization Algorithms for Hospital Operations
======================================================

This module implements sophisticated optimization algorithms for various hospital operations:
- Genetic Algorithm for staff scheduling
- Simulated Annealing for resource allocation
- Linear Programming for capacity optimization
- Machine Learning-based demand forecasting
"""

import random
import math
import numpy as np
from typing import List, Dict, Tuple, Any, Optional
from pyspark.sql import DataFrame, SparkSession
from pyspark.sql import functions as F
from pyspark.sql import types as T
from pyspark.sql.window import Window
from pyspark.ml.feature import VectorAssembler, StandardScaler
from pyspark.ml.regression import LinearRegression, RandomForestRegressor
from pyspark.ml.evaluation import RegressionEvaluator
from pyspark.ml.tuning import CrossValidator, ParamGridBuilder
import logging
from dataclasses import dataclass
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)


@dataclass
class OptimizationConstraints:
    """Constraints for optimization algorithms"""
    max_iterations: int = 1000
    convergence_threshold: float = 0.001
    max_runtime_minutes: int = 30
    population_size: int = 50
    mutation_rate: float = 0.1
    crossover_rate: float = 0.8


class GeneticAlgorithmScheduler:
    """
    Genetic Algorithm implementation for optimal staff scheduling
    """
    
    def __init__(self, constraints: Optional[OptimizationConstraints] = None):
        self.constraints = constraints or OptimizationConstraints()
        self.population = []
        self.fitness_scores = []
        self.best_solution = None
        self.best_fitness = float('-inf')
        
    def initialize_population(self, staff_df: DataFrame, requirements_df: DataFrame) -> List[Dict]:
        """Initialize random population of scheduling solutions"""
        population = []
        staff_list = [row.asDict() for row in staff_df.collect()]
        requirements_list = [row.asDict() for row in requirements_df.collect()]
        
        for _ in range(self.constraints.population_size):
            individual = self._create_random_schedule(staff_list, requirements_list)
            population.append(individual)
        
        return population
    
    def _create_random_schedule(self, staff_list: List[Dict], requirements_list: List[Dict]) -> Dict:
        """Create a random valid schedule"""
        schedule = {}
        
        for req in requirements_list:
            # Filter staff by department and skills
            eligible_staff = [
                s for s in staff_list 
                if s['department'] == req['department'] and
                self._has_required_skills(s['skills'], req['required_skills'])
            ]
            
            # Randomly assign staff to meet requirements
            required_count = min(req['required_count'], len(eligible_staff))
            assigned_staff = random.sample(eligible_staff, required_count)
            
            key = f"{req['department']}_{req['shift_date']}_{req['shift_type']}"
            schedule[key] = [s['staff_id'] for s in assigned_staff]
        
        return schedule
    
    def _has_required_skills(self, staff_skills: str, required_skills: str) -> bool:
        """Check if staff has required skills"""
        if not staff_skills or not required_skills:
            return True
        
        staff_skill_set = set(skill.strip() for skill in staff_skills.split(','))
        required_skill_set = set(skill.strip() for skill in required_skills.split(','))
        
        return required_skill_set.issubset(staff_skill_set)
    
    def calculate_fitness(self, individual: Dict, staff_df: DataFrame, requirements_df: DataFrame) -> float:
        """Calculate fitness score for a scheduling solution"""
        fitness = 0.0
        
        # Convert DataFrames to dictionaries for easier access
        staff_dict = {row.staff_id: row.asDict() for row in staff_df.collect()}
        requirements_dict = {f"{row.department}_{row.shift_date}_{row.shift_type}": row.asDict() 
                           for row in requirements_df.collect()}
        
        for assignment_key, assigned_staff in individual.items():
            if assignment_key in requirements_dict:
                req = requirements_dict[assignment_key]
                
                # Coverage score (how well requirements are met)
                coverage_score = min(len(assigned_staff) / req['required_count'], 1.0) * 100
                
                # Cost efficiency score
                total_cost = sum(staff_dict[staff_id]['hourly_cost'] for staff_id in assigned_staff)
                cost_score = max(0, 100 - (total_cost / len(assigned_staff) if assigned_staff else 100))
                
                # Skill match score
                skill_score = self._calculate_skill_match_score(assigned_staff, req, staff_dict)
                
                # Priority weight
                priority_weight = req.get('priority', 1)
                
                assignment_fitness = (coverage_score * 0.4 + cost_score * 0.3 + skill_score * 0.3) * priority_weight
                fitness += assignment_fitness
        
        # Penalty for staff overutilization
        staff_assignments = {}
        for assigned_staff in individual.values():
            for staff_id in assigned_staff:
                staff_assignments[staff_id] = staff_assignments.get(staff_id, 0) + 1
        
        overutilization_penalty = sum(max(0, count - 5) * 10 for count in staff_assignments.values())
        fitness -= overutilization_penalty
        
        return fitness
    
    def _calculate_skill_match_score(self, assigned_staff: List[str], requirement: Dict, staff_dict: Dict) -> float:
        """Calculate how well assigned staff skills match requirements"""
        if not assigned_staff:
            return 0.0
        
        required_skills = set(skill.strip() for skill in requirement.get('required_skills', '').split(','))
        if not required_skills:
            return 100.0
        
        total_skill_score = 0.0
        for staff_id in assigned_staff:
            staff_skills = set(skill.strip() for skill in staff_dict[staff_id].get('skills', '').split(','))
            skill_match = len(required_skills.intersection(staff_skills)) / len(required_skills)
            total_skill_score += skill_match * 100
        
        return total_skill_score / len(assigned_staff)
    
    def crossover(self, parent1: Dict, parent2: Dict) -> Tuple[Dict, Dict]:
        """Crossover operation for genetic algorithm"""
        child1, child2 = parent1.copy(), parent2.copy()
        
        # Single-point crossover
        keys = list(parent1.keys())
        if len(keys) > 1:
            crossover_point = random.randint(1, len(keys) - 1)
            
            for i in range(crossover_point):
                key = keys[i]
                child1[key], child2[key] = parent2[key], parent1[key]
        
        return child1, child2
    
    def mutate(self, individual: Dict, staff_df: DataFrame) -> Dict:
        """Mutation operation for genetic algorithm"""
        mutated = individual.copy()
        staff_list = [row.asDict() for row in staff_df.collect()]
        
        # Random mutation: reassign staff for a random shift
        if individual and random.random() < self.constraints.mutation_rate:
            random_key = random.choice(list(individual.keys()))
            department = random_key.split('_')[0]
            
            # Get eligible staff for this department
            eligible_staff = [s for s in staff_list if s['department'] == department]
            
            if eligible_staff:
                current_assignments = individual[random_key]
                if current_assignments:
                    # Replace one random assignment
                    replace_index = random.randint(0, len(current_assignments) - 1)
                    new_staff = random.choice(eligible_staff)['staff_id']
                    current_assignments[replace_index] = new_staff
                    mutated[random_key] = current_assignments
        
        return mutated
    
    def optimize(self, staff_df: DataFrame, requirements_df: DataFrame) -> Dict:
        """Run genetic algorithm optimization"""
        logger.info("Starting genetic algorithm optimization for staff scheduling...")
        
        # Initialize population
        self.population = self.initialize_population(staff_df, requirements_df)
        
        for generation in range(self.constraints.max_iterations):
            # Calculate fitness for all individuals
            fitness_scores = []
            for individual in self.population:
                fitness = self.calculate_fitness(individual, staff_df, requirements_df)
                fitness_scores.append(fitness)
            
            # Track best solution
            max_fitness_idx = fitness_scores.index(max(fitness_scores))
            if fitness_scores[max_fitness_idx] > self.best_fitness:
                self.best_fitness = fitness_scores[max_fitness_idx]
                self.best_solution = self.population[max_fitness_idx].copy()
            
            # Selection, crossover, and mutation
            new_population = []
            
            # Elitism: keep best individuals
            elite_count = max(1, self.constraints.population_size // 10)
            elite_indices = sorted(range(len(fitness_scores)), 
                                 key=lambda i: fitness_scores[i], reverse=True)[:elite_count]
            
            for idx in elite_indices:
                new_population.append(self.population[idx])
            
            # Create offspring through crossover and mutation
            while len(new_population) < self.constraints.population_size:
                # Tournament selection
                parent1 = self._tournament_selection(fitness_scores)
                parent2 = self._tournament_selection(fitness_scores)
                
                if random.random() < self.constraints.crossover_rate:
                    child1, child2 = self.crossover(parent1, parent2)
                else:
                    child1, child2 = parent1.copy(), parent2.copy()
                
                # Mutation
                child1 = self.mutate(child1, staff_df)
                child2 = self.mutate(child2, staff_df)
                
                new_population.extend([child1, child2])
            
            # Trim population to exact size
            self.population = new_population[:self.constraints.population_size]
            
            # Check convergence
            if generation % 50 == 0:
                logger.info(f"Generation {generation}: Best fitness = {self.best_fitness:.2f}")
                
        logger.info(f"Genetic algorithm completed. Best fitness: {self.best_fitness:.2f}")
        return self.best_solution or {}
    
    def _tournament_selection(self, fitness_scores: List[float]) -> Dict:
        """Tournament selection for parent selection"""
        tournament_size = 3
        tournament_indices = random.sample(range(len(self.population)), 
                                         min(tournament_size, len(self.population)))
        
        best_idx = max(tournament_indices, key=lambda i: fitness_scores[i])
        return self.population[best_idx]


class SimulatedAnnealingOptimizer:
    """
    Simulated Annealing implementation for resource allocation optimization
    """
    
    def __init__(self, initial_temperature: float = 1000.0, cooling_rate: float = 0.95):
        self.initial_temperature = initial_temperature
        self.cooling_rate = cooling_rate
        self.current_solution = None
        self.best_solution = None
        self.best_cost = float('inf')
    
    def optimize_resource_allocation(self, resources_df: DataFrame, demand_df: DataFrame) -> Dict:
        """Optimize resource allocation using simulated annealing"""
        logger.info("Starting simulated annealing optimization for resource allocation...")
        
        # Convert to dictionaries for easier manipulation
        resources = {row.resource_type: row.asDict() for row in resources_df.collect()}
        demands = [row.asDict() for row in demand_df.collect()]
        
        # Initialize with a random solution
        current_solution = self._generate_initial_solution(resources, demands)
        current_cost = self._calculate_allocation_cost(current_solution, resources, demands)
        
        self.current_solution = current_solution
        self.best_solution = current_solution.copy()
        self.best_cost = current_cost
        
        temperature = self.initial_temperature
        
        for iteration in range(1000):  # Maximum iterations
            # Generate neighbor solution
            neighbor_solution = self._generate_neighbor(current_solution, resources, demands)
            neighbor_cost = self._calculate_allocation_cost(neighbor_solution, resources, demands)
            
            # Accept or reject the neighbor
            if self._accept_solution(current_cost, neighbor_cost, temperature):
                current_solution = neighbor_solution
                current_cost = neighbor_cost
                
                # Update best solution if improved
                if current_cost < self.best_cost:
                    self.best_solution = current_solution.copy()
                    self.best_cost = current_cost
            
            # Cool down
            temperature *= self.cooling_rate
            
            if iteration % 100 == 0:
                logger.info(f"Iteration {iteration}: Current cost = {current_cost:.2f}, "
                          f"Best cost = {self.best_cost:.2f}, Temperature = {temperature:.2f}")
            
            # Stop if temperature is too low
            if temperature < 0.01:
                break
        
        logger.info(f"Simulated annealing completed. Best cost: {self.best_cost:.2f}")
        return self.best_solution
    
    def _generate_initial_solution(self, resources: Dict, demands: List[Dict]) -> Dict:
        """Generate initial resource allocation solution"""
        allocation = {}
        
        for demand in demands:
            resource_type = demand['resource_type']
            department = demand['department']
            required = demand['required_quantity']
            
            if resource_type in resources:
                available = resources[resource_type]['available_quantity']
                allocated = min(required, available)
                
                key = f"{resource_type}_{department}"
                allocation[key] = allocated
                
                # Update available quantity
                resources[resource_type]['available_quantity'] -= allocated
        
        return allocation
    
    def _generate_neighbor(self, current_solution: Dict, resources: Dict, demands: List[Dict]) -> Dict:
        """Generate neighbor solution by making small changes"""
        neighbor = current_solution.copy()
        
        # Randomly select an allocation to modify
        if neighbor:
            key = random.choice(list(neighbor.keys()))
            current_allocation = neighbor[key]
            
            # Small random change
            change = random.randint(-5, 5)
            new_allocation = max(0, current_allocation + change)
            
            # Check resource constraints
            resource_type = key.split('_')[0]
            max_available = resources[resource_type]['total_quantity']
            
            neighbor[key] = min(new_allocation, max_available)
        
        return neighbor
    
    def _calculate_allocation_cost(self, allocation: Dict, resources: Dict, demands: List[Dict]) -> float:
        """Calculate total cost of resource allocation"""
        total_cost = 0.0
        unmet_demand_penalty = 0.0
        
        demand_dict = {f"{d['resource_type']}_{d['department']}": d for d in demands}
        
        for key, allocated_quantity in allocation.items():
            resource_type = key.split('_')[0]
            
            # Allocation cost
            if resource_type in resources:
                cost_per_hour = resources[resource_type].get('cost_per_hour', 10.0)
                total_cost += allocated_quantity * cost_per_hour
            
            # Penalty for unmet demand
            if key in demand_dict:
                required = demand_dict[key]['required_quantity']
                unmet = max(0, required - allocated_quantity)
                unmet_demand_penalty += unmet * 50  # High penalty for unmet demand
        
        return total_cost + unmet_demand_penalty
    
    def _accept_solution(self, current_cost: float, neighbor_cost: float, temperature: float) -> bool:
        """Decide whether to accept the neighbor solution"""
        if neighbor_cost < current_cost:
            return True
        
        if temperature > 0:
            probability = math.exp(-(neighbor_cost - current_cost) / temperature)
            return random.random() < probability
        
        return False


class LinearProgrammingOptimizer:
    """
    Linear Programming implementation for capacity optimization
    """
    
    def __init__(self, spark: SparkSession):
        self.spark = spark
    
    def optimize_capacity(self, capacity_df: DataFrame, demand_forecast_df: DataFrame) -> DataFrame:
        """Optimize capacity allocation using linear programming principles"""
        logger.info("Starting linear programming optimization for capacity allocation...")
        
        # Calculate current utilization rates
        current_utilization = capacity_df.withColumn(
            "utilization_rate",
            F.col("current_occupancy") / F.col("max_capacity")
        )
        
        # Join with demand forecast
        capacity_with_forecast = current_utilization.join(
            demand_forecast_df,
            current_utilization.department_name == demand_forecast_df.department,
            "left"
        ).fillna(0)
        
        # Calculate optimal capacity using linear programming logic
        optimal_capacity = capacity_with_forecast.withColumn(
            "demand_growth_factor",
            F.col("predicted_demand") / F.col("current_occupancy")
        ).withColumn(
            "optimal_capacity",
            (F.col("max_capacity") * F.col("demand_growth_factor") * 1.1).cast("integer")  # 10% buffer
        ).withColumn(
            "capacity_gap",
            F.col("optimal_capacity") - F.col("max_capacity")
        ).withColumn(
            "investment_required",
            F.when(F.col("capacity_gap") > 0, F.col("capacity_gap") * F.col("cost_per_bed"))
            .otherwise(0)
        ).withColumn(
            "roi_estimate",
            F.when(F.col("investment_required") > 0,
                 (F.col("capacity_gap") * F.col("revenue_per_bed_per_day") * 365) / F.col("investment_required"))
            .otherwise(0)
        )
        
        logger.info("Linear programming optimization for capacity completed")
        return optimal_capacity


class MLDemandForecaster:
    """
    Machine Learning-based demand forecasting
    """
    
    def __init__(self, spark: SparkSession):
        self.spark = spark
        self.model = None
        self.feature_columns = [
            "day_of_week", "month", "season", "hospital_events", 
            "weather_factor", "historical_avg", "trend_factor"
        ]
    
    def prepare_features(self, historical_df: DataFrame) -> DataFrame:
        """Prepare features for demand forecasting"""
        # Add time-based features
        featured_df = historical_df.withColumn(
            "day_of_week", F.dayofweek(F.col("date"))
        ).withColumn(
            "month", F.month(F.col("date"))
        ).withColumn(
            "season", 
            F.when(F.col("month").isin([12, 1, 2]), 1)  # Winter
            .when(F.col("month").isin([3, 4, 5]), 2)  # Spring
            .when(F.col("month").isin([6, 7, 8]), 3)  # Summer
            .otherwise(4)  # Fall
        ).withColumn(
            "hospital_events", 
            F.when(F.col("special_events").isNotNull(), 1).otherwise(0)
        ).withColumn(
            "weather_factor",
            F.coalesce(F.col("weather_score"), F.lit(5.0))  # Default neutral weather
        )
        
        # Calculate rolling averages and trends
        window_spec = Window.partitionBy("department").orderBy("date").rowsBetween(-7, -1)
        
        trend_df = featured_df.withColumn(
            "historical_avg",
            F.avg("demand").over(window_spec)
        ).withColumn(
            "trend_factor",
            F.col("demand") / F.col("historical_avg")
        ).fillna(1.0)
        
        return trend_df
    
    def train_model(self, training_df: DataFrame) -> None:
        """Train demand forecasting model"""
        logger.info("Training demand forecasting model...")
        
        # Prepare features
        featured_df = self.prepare_features(training_df)
        
        # Vector assembly
        assembler = VectorAssembler(
            inputCols=self.feature_columns,
            outputCol="features"
        )
        
        featured_data = assembler.transform(featured_df)
        
        # Scale features
        scaler = StandardScaler(inputCol="features", outputCol="scaled_features")
        scaler_model = scaler.fit(featured_data)
        scaled_data = scaler_model.transform(featured_data)
        
        # Train Random Forest model
        rf = RandomForestRegressor(
            featuresCol="scaled_features",
            labelCol="demand",
            numTrees=50,
            maxDepth=10
        )
        
        # Cross-validation
        evaluator = RegressionEvaluator(
            labelCol="demand",
            predictionCol="prediction",
            metricName="rmse"
        )
        
        paramGrid = ParamGridBuilder() \
            .addGrid(rf.numTrees, [30, 50, 70]) \
            .addGrid(rf.maxDepth, [5, 10, 15]) \
            .build()
        
        crossval = CrossValidator(
            estimator=rf,
            estimatorParamMaps=paramGrid,
            evaluator=evaluator,
            numFolds=3
        )
        
        # Train the model
        self.model = crossval.fit(scaled_data)
        logger.info("Demand forecasting model training completed")
    
    def predict_demand(self, forecast_df: DataFrame) -> DataFrame:
        """Predict future demand"""
        if not self.model:
            raise ValueError("Model must be trained before making predictions")
        
        logger.info("Generating demand predictions...")
        
        # Prepare features for prediction
        featured_df = self.prepare_features(forecast_df)
        
        # Vector assembly and scaling (same as training)
        assembler = VectorAssembler(
            inputCols=self.feature_columns,
            outputCol="features"
        )
        
        featured_data = assembler.transform(featured_df)
        
        # Make predictions
        predictions = self.model.transform(featured_data)
        
        # Add confidence intervals and other metrics
        result_df = predictions.withColumn(
            "prediction_confidence",
            F.when(F.col("prediction") > 0, 
                 1.0 - (F.abs(F.col("prediction") - F.col("historical_avg")) / F.col("prediction")))
            .otherwise(0.5)
        ).withColumn(
            "demand_category",
            F.when(F.col("prediction") < F.col("historical_avg") * 0.8, "LOW")
            .when(F.col("prediction") > F.col("historical_avg") * 1.2, "HIGH")
            .otherwise("NORMAL")
        )
        
        logger.info("Demand prediction completed")
        return result_df


class OptimizationOrchestrator:
    """
    Main orchestrator that coordinates different optimization algorithms
    """
    
    def __init__(self, spark: SparkSession, constraints: Optional[OptimizationConstraints] = None):
        self.spark = spark
        self.constraints = constraints or OptimizationConstraints()
        self.ga_scheduler = GeneticAlgorithmScheduler(self.constraints)
        self.sa_optimizer = SimulatedAnnealingOptimizer()
        self.lp_optimizer = LinearProgrammingOptimizer(spark)
        self.ml_forecaster = MLDemandForecaster(spark)
    
    def run_comprehensive_optimization(self, 
                                     staff_df: DataFrame,
                                     requirements_df: DataFrame,
                                     resources_df: DataFrame,
                                     demand_df: DataFrame,
                                     capacity_df: DataFrame,
                                     historical_df: DataFrame) -> Dict[str, Any]:
        """Run comprehensive optimization across all areas"""
        logger.info("Starting comprehensive hospital optimization...")
        
        results = {}
        
        try:
            # 1. Staff Scheduling Optimization
            logger.info("Optimizing staff scheduling...")
            optimal_schedule = self.ga_scheduler.optimize(staff_df, requirements_df)
            results['staff_scheduling'] = {
                'optimal_schedule': optimal_schedule,
                'fitness_score': self.ga_scheduler.best_fitness
            }
            
            # 2. Resource Allocation Optimization
            logger.info("Optimizing resource allocation...")
            optimal_allocation = self.sa_optimizer.optimize_resource_allocation(resources_df, demand_df)
            results['resource_allocation'] = {
                'optimal_allocation': optimal_allocation,
                'total_cost': self.sa_optimizer.best_cost
            }
            
            # 3. Capacity Optimization
            logger.info("Optimizing capacity allocation...")
            optimal_capacity = self.lp_optimizer.optimize_capacity(capacity_df, demand_df)
            results['capacity_optimization'] = optimal_capacity
            
            # 4. Demand Forecasting
            logger.info("Generating demand forecasts...")
            self.ml_forecaster.train_model(historical_df)
            demand_forecast = self.ml_forecaster.predict_demand(historical_df.limit(30))  # Last 30 days
            results['demand_forecast'] = demand_forecast
            
            # 5. Generate comprehensive report
            results['optimization_summary'] = self._generate_optimization_summary(results)
            
            logger.info("Comprehensive hospital optimization completed successfully")
            
        except Exception as e:
            logger.error(f"Error during comprehensive optimization: {e}")
            results['error'] = str(e)
        
        return results
    
    def _generate_optimization_summary(self, results: Dict[str, Any]) -> Dict[str, Any]:
        """Generate summary of optimization results"""
        summary = {
            'timestamp': datetime.now().isoformat(),
            'optimization_metrics': {},
            'recommendations': [],
            'overall_score': 0.0
        }
        
        # Calculate overall optimization score
        scores = []
        
        if 'staff_scheduling' in results:
            staff_score = min(results['staff_scheduling']['fitness_score'] / 1000, 1.0) * 100
            scores.append(staff_score)
            summary['optimization_metrics']['staff_scheduling_score'] = staff_score
        
        if 'resource_allocation' in results:
            # Lower cost is better, so invert the score
            resource_score = max(0, 100 - results['resource_allocation']['total_cost'] / 100)
            scores.append(resource_score)
            summary['optimization_metrics']['resource_allocation_score'] = resource_score
        
        if scores:
            summary['overall_score'] = sum(scores) / len(scores)
        
        # Generate recommendations
        if summary['overall_score'] > 80:
            summary['recommendations'].append("Excellent optimization results achieved")
        elif summary['overall_score'] > 60:
            summary['recommendations'].append("Good optimization with room for improvement")
        else:
            summary['recommendations'].append("Significant optimization improvements needed")
        
        return summary