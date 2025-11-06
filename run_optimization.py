# Example Script to Run Hospital Optimization
# This script demonstrates how to run the complete optimization workflow

import os
import sys
from pyspark.sql import SparkSession

# Add src directory to path
src_path = os.path.join(os.path.dirname(__file__), 'src')
if src_path not in sys.path:
    sys.path.insert(0, src_path)

# Import hospital optimization modules
try:
    from src.hospital_optimizer import HospitalOptimizer
    from src.data_generator import HospitalDataGenerator
    from src.optimization_algorithms import OptimizationOrchestrator
except ImportError as e:
    print(f"❌ Import error: {e}")
    print("Make sure you're running from the project root directory")
    sys.exit(1)

def main():
    """Main function to run hospital optimization demo"""
    
    print("🏥 Hospital Optimization System")
    print("=" * 50)
    
    # Initialize Spark Session
    spark = SparkSession.builder \
        .appName("HospitalOptimizationExample") \
        .config("spark.sql.adaptive.enabled", "true") \
        .config("spark.driver.memory", "4g") \
        .getOrCreate()
    
    optimizer = None  # Initialize to avoid unbound variable
    
    try:
        # Step 1: Generate sample data
        print("\n📊 Step 1: Generating sample hospital data...")
        generator = HospitalDataGenerator(spark)
        dataset = generator.generate_complete_dataset(
            staff_count=100,
            patient_count=300,
            equipment_count=80,
            days=14
        )
        
        # Save generated data
        print("💾 Saving generated data...")
        generator.save_dataset(dataset, "data/raw")
        
        # Step 2: Initialize optimizer
        print("\n🔧 Step 2: Initializing optimizer...")
        optimizer = HospitalOptimizer("HospitalOptimizationExample", "config/optimization_config.json")
        
        # Step 3: Run optimizations
        print("\n🚀 Step 3: Running optimizations...")
        
        # Staff scheduling
        print("   • Optimizing staff scheduling...")
        optimal_schedule = optimizer.optimize_staff_scheduling(
            dataset["staff"], 
            dataset["requirements"]
        )
        
        # Resource allocation
        print("   • Optimizing resource allocation...")
        demand_df = spark.createDataFrame([
            {"department": "Emergency", "resource_type": "Ventilator", "required_quantity": 10},
            {"department": "ICU", "resource_type": "Monitor", "required_quantity": 15},
            {"department": "Surgery", "resource_type": "Bed", "required_quantity": 20}
        ])
        
        optimal_allocation = optimizer.optimize_resource_allocation(
            dataset["resources"],
            demand_df
        )
        
        # Step 4: Generate reports
        print("\n📊 Step 4: Generating optimization reports...")
        report = optimizer.generate_optimization_report(
            optimal_schedule,
            optimal_allocation,
            dataset["patients"],
            dataset["equipment"]
        )
        
        # Step 5: Save results
        print("\n💾 Step 5: Saving optimization results...")
        optimizer.save_results(optimal_schedule, "output/optimal_schedule")
        optimizer.save_results(optimal_allocation, "output/optimal_allocation")
        
        # Print summary
        print("\n✅ Optimization Complete!")
        print("=" * 50)
        print("📋 Summary:")
        if 'staffing' in report['summary']:
            print(f"   • Staff assignments: {report['summary']['staffing']['total_assignments']}")
            print(f"   • Total scheduling cost: ${report['summary']['staffing']['total_cost']:,.2f}")
        
        if 'resources' in report['summary']:
            print(f"   • Resource allocations: {report['summary']['resources']['total_allocations']}")
            print(f"   • Average efficiency: {report['summary']['resources']['average_efficiency']:.2%}")
        
        print("\n📁 Results saved to output/ directory")
        print("🎯 Recommendations:")
        for i, rec in enumerate(report.get('recommendations', []), 1):
            print(f"   {i}. {rec}")
            
    except Exception as e:
        print(f"❌ Error during optimization: {e}")
        raise
    
    finally:
        # Clean up
        print("\n🧹 Cleaning up...")
        if optimizer is not None:
            optimizer.close()
        spark.stop()
        print("✅ Done!")

if __name__ == "__main__":
    main()