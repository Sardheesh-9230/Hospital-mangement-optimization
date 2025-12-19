# Report Export Features - PDF and Excel

## Overview
The Hospital Optimization System now supports exporting reports in **PDF** and **Excel** formats instead of JSON. This enhancement provides professional, formatted reports that are easy to share and analyze.

## What Changed

### 1. New Dependencies Added
Added to [requirements.txt](requirements.txt):
- **openpyxl** (>=3.0.0) - Excel file generation
- **xlsxwriter** (>=3.0.0) - Advanced Excel formatting
- **reportlab** (>=3.6.0) - PDF generation
- **Pillow** (>=9.0.0) - Image support for PDFs

### 2. New Report Exporter Module
Created [src/report_exporter.py](src/report_exporter.py) with:
- `ReportExporter` class for generating formatted reports
- PDF export functions with professional styling
- Excel export functions with formatting, borders, and colors
- Support for three report types:
  - Staff Scheduling Reports
  - Resource Allocation Reports
  - Dashboard Metrics Reports

### 3. API Endpoints Added
New export endpoints in [webapp/app_csv.py](webapp/app_csv.py):
- `/api/export/staff-schedule/<format>` - Export staff scheduling (PDF/Excel)
- `/api/export/resource-allocation/<format>` - Export resource allocation (PDF/Excel)
- `/api/export/dashboard-metrics/<format>` - Export dashboard metrics (PDF/Excel)

### 4. Frontend Updates
Updated HTML templates with dropdown export menus:
- [staff_scheduling.html](webapp/templates/staff_scheduling.html) - PDF/Excel export options
- [resource_allocation.html](webapp/templates/resource_allocation.html) - PDF/Excel export options
- [dashboard.html](webapp/templates/dashboard.html) - Dashboard metrics export

## Features

### PDF Reports Include:
- ✅ Professional formatting with colors and styling
- ✅ Company branding and headers
- ✅ Structured data tables with borders
- ✅ Key metrics summary sections
- ✅ Alternating row colors for readability
- ✅ Timestamp and status information

### Excel Reports Include:
- ✅ Multiple worksheets (Summary + Details)
- ✅ Formatted headers with colors
- ✅ Auto-adjusted column widths
- ✅ Cell borders and styling
- ✅ Alternating row colors
- ✅ Professional layout

## How to Use

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Run the Web Application
```bash
# CSV Mode (recommended)
python webapp/app_csv.py

# Full Mode (requires Spark)
python webapp/app.py
```

### 3. Export Reports
1. Navigate to any optimization page (Staff Scheduling, Resource Allocation, or Dashboard)
2. Run an optimization or view existing data
3. Click the **Export** dropdown button
4. Select either:
   - **Export as PDF** - Professional PDF report
   - **Export as Excel** - Formatted Excel spreadsheet

### 4. Find Your Reports
Exported files are saved to the `output/` directory with timestamps:
- `staff_schedule_YYYYMMDD_HHMMSS.pdf`
- `staff_schedule_YYYYMMDD_HHMMSS.xlsx`
- `resource_allocation_YYYYMMDD_HHMMSS.pdf`
- `resource_allocation_YYYYMMDD_HHMMSS.xlsx`
- `dashboard_metrics_YYYYMMDD_HHMMSS.pdf`
- `dashboard_metrics_YYYYMMDD_HHMMSS.xlsx`

## Report Types

### 1. Staff Schedule Report
**Contents:**
- Fitness Score, Coverage Rate, Cost Efficiency, Staff Utilization
- Complete staff assignment schedule
- Department and shift information

### 2. Resource Allocation Report
**Contents:**
- Average efficiency, total allocations, optimization score
- Resource details (name, type, department, utilization)
- Allocation recommendations

### 3. Dashboard Metrics Report
**Contents:**
- Department statistics
- Staff statistics  
- Patient statistics
- Resource statistics
- Utilization and efficiency metrics

## Code Examples

### Exporting from Python Code
```python
from src.report_exporter import export_to_pdf, export_to_excel

# Prepare data
data = {
    'status': 'success',
    'fitness_score': 850.5,
    'coverage_rate': 0.95,
    'staff_utilization': 0.85,
    'schedule': [
        {'staff_name': 'Dr. Smith', 'department': 'Emergency', 'shift': '2024-01-15 Morning'},
        # ... more entries
    ]
}

# Export to PDF
pdf_path = export_to_pdf(data, 'staff_schedule', output_dir='./output')

# Export to Excel
excel_path = export_to_excel(data, 'staff_schedule', output_dir='./output')
```

### Using the API Directly
```javascript
// Download PDF report
fetch('/api/export/staff-schedule/pdf')
    .then(response => response.blob())
    .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'staff_schedule.pdf';
        a.click();
    });

// Download Excel report
fetch('/api/export/resource-allocation/excel')
    .then(response => response.blob())
    .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'resource_allocation.xlsx';
        a.click();
    });
```

## Benefits

✅ **Professional Reports** - Well-formatted, presentation-ready documents  
✅ **Easy Sharing** - PDF and Excel are universally compatible formats  
✅ **Better Analysis** - Excel files allow further data manipulation  
✅ **Archival** - PDF ensures consistent rendering across all devices  
✅ **Compliance** - Suitable for regulatory and audit requirements  
✅ **User-Friendly** - Simple dropdown interface for export  

## Troubleshooting

### Installation Issues
If you encounter issues installing reportlab or openpyxl:
```bash
# Windows
pip install --upgrade pip
pip install reportlab openpyxl xlsxwriter Pillow

# Linux/Mac
pip3 install --upgrade pip
pip3 install reportlab openpyxl xlsxwriter Pillow
```

### PDF Generation Errors
Ensure reportlab is properly installed:
```bash
python -c "from reportlab.pdfgen import canvas; print('ReportLab OK')"
```

### Excel Generation Errors
Ensure openpyxl is properly installed:
```bash
python -c "from openpyxl import Workbook; print('openpyxl OK')"
```

## Future Enhancements
- 📊 Add charts and graphs to PDF reports
- 🎨 Customizable report templates
- 📧 Email report delivery
- ⏰ Scheduled report generation
- 📈 Trend analysis in Excel reports

## Support
For issues or questions, refer to the main [README.md](README.md) or check the project documentation.

---

**Last Updated:** December 18, 2025  
**Version:** 1.0.0
