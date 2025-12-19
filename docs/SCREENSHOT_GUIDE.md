# 📸 **Screenshot Guide for Project Report**

## **Health Resource Optimizer - Screenshot Capture Instructions**

This guide shows you exactly which screenshots to capture for your project report and where to find them.

---

## **🎯 Recommended Screenshots (Priority Order)**

### **1. 🏥 Main Dashboard** ⭐⭐⭐ (ESSENTIAL)
**URL**: http://localhost:5000  
**What it shows**: 
- Overall system overview
- Real-time KPIs (Bed Occupancy, Staff Utilization, Patient Satisfaction)
- Department status cards
- Navigation menu
- System health indicators

**How to capture**:
1. Start application: `.\start_csv.bat`
2. Open browser to: http://localhost:5000
3. Wait for dashboard to fully load
4. Press `Win + Shift + S` (Windows) or use Snipping Tool
5. Save as: `dashboard-main.png`

---

### **2. 🔥 Spark Web UI** ⭐⭐⭐ (ESSENTIAL FOR TECHNICAL REPORT)
**URL**: http://localhost:4040  
**What it shows**:
- Apache Spark job execution
- Stages and tasks
- Executors and storage
- Environment configuration
- SQL queries execution
- Streaming status (if applicable)

**How to capture**:
1. Ensure Spark is running (start with full mode: `.\start_server.bat`)
2. Open browser to: http://localhost:4040
3. Navigate through tabs:
   - **Jobs Tab** (Main view) ⭐ CAPTURE THIS
   - **Stages Tab** (Detailed execution)
   - **Storage Tab** (RDD/DataFrame cache)
   - **Environment Tab** (Configuration)
   - **Executors Tab** (Resource usage)
   - **SQL Tab** (Query execution) ⭐ CAPTURE THIS
4. Save as: `spark-ui-jobs.png` and `spark-ui-sql.png`

**Important Notes**:
- Spark UI is only available when running in **FULL SPARK MODE**
- Use `start_server.bat` instead of `start_csv.bat`
- Spark UI runs on port 4040 by default
- If you see "Running Applications: None", trigger a Spark job first

---

### **3. 🏥 Resource Allocation Page** ⭐⭐⭐ (SHOWS CSV INTEGRATION)
**URL**: http://localhost:5000/resource-allocation  
**What it shows**:
- 150+ medical equipment from CSV data
- Status-based color coding (Available, In Use, Maintenance, Out of Order)
- Utilization analytics with progress bars
- Smart insights panel
- Maintenance overdue warnings
- Cost optimization recommendations
- Search and filter functionality

**How to capture**:
1. Navigate to Resource Allocation page
2. Scroll to show various sections:
   - Equipment cards with status
   - Analytics panel
   - Insights section
3. Save as: `resource-allocation.png`

---

### **4. 📊 Demand Forecasting** ⭐⭐ (SHOWS AI/ML)
**URL**: http://localhost:5000/demand-forecast  
**What it shows**:
- Interactive forecast chart (30 days)
- Multiple visualization types (Line, Area, Confidence Bands)
- Smart AI recommendations
- Forecast accuracy metrics
- Seasonal and trend factors

**How to capture**:
1. Navigate to Demand Forecast page
2. Generate a forecast (click "Generate Forecast" button)
3. Switch chart type to "Confidence Bands" for visual impact
4. Save as: `demand-forecast.png`

---

### **5. 👥 Staff Scheduling Optimization** ⭐⭐ (SHOWS ALGORITHM)
**URL**: http://localhost:5000/staff-scheduling  
**What it shows**:
- Genetic algorithm optimization
- Optimized schedule table
- Department-wise assignments
- Cost calculations
- Efficiency scores
- Constraint satisfaction

**How to capture**:
1. Navigate to Staff Scheduling page
2. Click "Optimize Schedule" button
3. Wait for results to display
4. Save as: `staff-scheduling.png`

---

### **6. 🔄 Patient Flow Management** ⭐ (OPTIONAL)
**URL**: Navigate via menu to Patient Flow  
**What it shows**:
- Patient journey stages
- Registration → Triage → Examination → Treatment → Discharge
- Department distribution
- Wait time analytics

**How to capture**:
1. Navigate to Patient Flow page
2. View the complete workflow
3. Save as: `patient-flow.png`

---

### **7. 📈 Analytics Dashboard** ⭐ (OPTIONAL)
**What it shows**:
- Business intelligence reports
- Interactive charts
- Department performance metrics
- Trend analysis

---

## **🎨 Screenshot Best Practices**

### **Resolution & Quality**
- Use **1920x1080** or higher resolution
- Capture in **fullscreen mode** for maximum detail
- Use **PNG format** for better quality than JPG
- Ensure all text is readable

### **Browser Settings**
- **Zoom**: Set to 100% for accurate representation
- **Clear cookies**: For consistent appearance
- **Disable browser extensions**: To avoid extra toolbar clutter

### **Capture Tools**
- **Windows**: Win + Shift + S (Snipping Tool)
- **Windows**: Print Screen + Paint
- **Third-party**: Greenshot, ShareX, Lightshot

---

## **📁 Screenshot Organization**

Save all screenshots in: `docs/screenshots/`

**Naming Convention**:
```
docs/screenshots/
├── 01-dashboard-main.png           (Main dashboard overview)
├── 02-spark-ui-jobs.png            (Spark UI - Jobs tab)
├── 03-spark-ui-sql.png             (Spark UI - SQL tab)
├── 04-resource-allocation.png      (Resource management)
├── 05-demand-forecast.png          (AI forecasting)
├── 06-staff-scheduling.png         (Staff optimization)
├── 07-patient-flow.png             (Patient journey)
└── 08-analytics-dashboard.png      (Analytics & BI)
```

---

## **🚀 Quick Capture Workflow**

### **For CSV Mode Screenshots** (Dashboard, Resources, Forecast):
```bash
# Terminal
.\start_csv.bat

# Browser
http://localhost:5000              → Capture Dashboard
http://localhost:5000/resource-allocation  → Capture Resources
http://localhost:5000/demand-forecast      → Capture Forecast
```

### **For Spark UI Screenshots** (Technical):
```bash
# Terminal - Use FULL Spark mode
.\start_server.bat

# Browser
http://localhost:4040              → Capture Spark Jobs
http://localhost:4040/SQL          → Capture Spark SQL
http://localhost:4040/stages       → Capture Spark Stages
```

---

## **📊 Screenshot Usage in Report**

### **Section 1: System Overview**
- Main Dashboard screenshot
- Shows entire system at a glance

### **Section 2: Technical Architecture**
- Spark Web UI screenshot (Jobs tab)
- Shows distributed computing capability
- Demonstrates big data processing

### **Section 3: Core Features**
- Resource Allocation screenshot
- Shows CSV data integration with real equipment
- Demonstrates smart insights and analytics

### **Section 4: AI/ML Capabilities**
- Demand Forecasting screenshot
- Shows predictive analytics
- Demonstrates multiple visualization types

### **Section 5: Optimization Algorithms**
- Staff Scheduling screenshot
- Shows genetic algorithm results
- Demonstrates constraint satisfaction

---

## **✅ Minimum Required Screenshots for Report**

For a comprehensive project report, capture at least these **3 essential screenshots**:

1. ✅ **Main Dashboard** - System overview
2. ✅ **Spark Web UI (Jobs)** - Technical capability
3. ✅ **Resource Allocation** - Real data integration

---

## **🔧 Troubleshooting**

### **Spark UI Not Accessible (localhost:4040)**
**Solution**:
1. Stop CSV mode: Press Ctrl+C in terminal
2. Start full Spark mode: `.\start_server.bat`
3. Wait 10-15 seconds for Spark to initialize
4. Access: http://localhost:4040
5. If still not working, check if port 4040 is in use: `netstat -ano | findstr :4040`

### **Dashboard Not Loading**
**Solution**:
1. Check if port 5000 is already in use
2. Restart the application
3. Clear browser cache

### **Blank Charts/Missing Data**
**Solution**:
1. Ensure CSV files are in `data/csv/` folder
2. Click "Generate" or "Optimize" buttons
3. Wait for processing to complete

---

## **📝 After Capturing Screenshots**

1. ✅ Review all screenshots for quality
2. ✅ Ensure text is readable
3. ✅ Crop unnecessary parts (browser toolbar, taskbar)
4. ✅ Save in `docs/screenshots/` folder
5. ✅ Update PROJECT_REPORT.md with image references

---

## **🎯 Next Steps**

Once you've captured the screenshots, I can help you:
1. Add them to the PROJECT_REPORT.md file
2. Create proper markdown image references
3. Add captions and descriptions
4. Organize them in appropriate report sections

**Let me know when you're ready to add the screenshots to the report!** 📄✨
