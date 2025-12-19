"""
Hospital Optimization System - Report Exporter
==============================================

This module provides functionality to export optimization reports as PDF and Excel files.
"""

import os
from datetime import datetime
from typing import Dict, Any, List, Optional, cast
import pandas as pd
from io import BytesIO
import logging

# PDF Libraries
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak, Image
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.pdfgen import canvas

# Excel Libraries
from openpyxl import Workbook
from openpyxl.worksheet.worksheet import Worksheet
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.chart import BarChart, PieChart, LineChart, Reference
from openpyxl.utils import get_column_letter

logger = logging.getLogger(__name__)


class ReportExporter:
    """
    Export optimization reports in PDF and Excel formats
    """
    
    def __init__(self):
        self.styles = getSampleStyleSheet()
        self._add_custom_styles()
    
    def _add_custom_styles(self):
        """Add custom paragraph styles for PDF"""
        # Title style
        self.styles.add(ParagraphStyle(
            name='CustomTitle',
            parent=self.styles['Heading1'],
            fontSize=24,
            textColor=colors.HexColor('#2C3E50'),
            spaceAfter=30,
            alignment=TA_CENTER,
            fontName='Helvetica-Bold'
        ))
        
        # Subtitle style
        self.styles.add(ParagraphStyle(
            name='CustomSubtitle',
            parent=self.styles['Heading2'],
            fontSize=16,
            textColor=colors.HexColor('#34495E'),
            spaceAfter=12,
            spaceBefore=12,
            fontName='Helvetica-Bold'
        ))
        
        # Section header style
        self.styles.add(ParagraphStyle(
            name='SectionHeader',
            parent=self.styles['Heading3'],
            fontSize=14,
            textColor=colors.HexColor('#2980B9'),
            spaceAfter=10,
            spaceBefore=10,
            fontName='Helvetica-Bold'
        ))
    
    def export_staff_schedule_pdf(self, schedule_data: Dict[str, Any], filepath: str) -> str:
        """
        Export staff scheduling optimization results to PDF
        
        Args:
            schedule_data: Dictionary containing schedule information
            filepath: Output file path for PDF
        
        Returns:
            Path to generated PDF file
        """
        logger.info(f"Generating staff schedule PDF report: {filepath}")
        
        # Create PDF document
        doc = SimpleDocTemplate(filepath, pagesize=letter)
        story = []
        
        # Title
        title = Paragraph("Staff Scheduling Optimization Report", self.styles['CustomTitle'])
        story.append(title)
        story.append(Spacer(1, 0.2*inch))
        
        # Metadata
        timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        meta_text = f"<b>Generated:</b> {timestamp}<br/><b>Status:</b> {schedule_data.get('status', 'N/A').upper()}"
        story.append(Paragraph(meta_text, self.styles['Normal']))
        story.append(Spacer(1, 0.3*inch))
        
        # Key Metrics Section
        story.append(Paragraph("Key Performance Metrics", self.styles['SectionHeader']))
        
        metrics_data = [
            ['Metric', 'Value'],
            ['Fitness Score', f"{schedule_data.get('fitness_score', 0):.2f}"],
            ['Coverage Rate', f"{schedule_data.get('coverage_rate', 0)*100:.1f}%"],
            ['Cost Efficiency', f"{schedule_data.get('cost_efficiency', 0)*100:.1f}%"],
            ['Staff Utilization', f"{schedule_data.get('staff_utilization', 0)*100:.1f}%"],
        ]
        
        metrics_table = Table(metrics_data, colWidths=[3*inch, 2*inch])
        metrics_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#3498DB')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 12),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 10),
        ]))
        
        story.append(metrics_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Schedule Details Section
        if 'schedule' in schedule_data and schedule_data['schedule']:
            story.append(Paragraph("Optimized Schedule", self.styles['SectionHeader']))
            
            schedule_list = schedule_data['schedule'][:30]  # Limit to 30 entries for PDF
            
            schedule_table_data = [['Staff Name', 'Department', 'Shift']]
            for item in schedule_list:
                schedule_table_data.append([
                    item.get('staff_name', 'N/A'),
                    item.get('department', 'N/A'),
                    item.get('shift', 'N/A')
                ])
            
            schedule_table = Table(schedule_table_data, colWidths=[2*inch, 2*inch, 2.5*inch])
            schedule_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2ECC71')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 10),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('BACKGROUND', (0, 1), (-1, -1), colors.white),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
                ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
                ('FONTSIZE', (0, 1), (-1, -1), 9),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.lightgrey]),
            ]))
            
            story.append(schedule_table)
            
            if len(schedule_data['schedule']) > 30:
                story.append(Spacer(1, 0.2*inch))
                note = Paragraph(f"<i>Note: Showing first 30 of {len(schedule_data['schedule'])} assignments</i>", 
                               self.styles['Normal'])
                story.append(note)
        
        # Build PDF
        doc.build(story)
        logger.info(f"PDF report generated successfully: {filepath}")
        return filepath
    
    def export_staff_schedule_excel(self, schedule_data: Dict[str, Any], filepath: str) -> str:
        """
        Export staff scheduling optimization results to Excel
        
        Args:
            schedule_data: Dictionary containing schedule information
            filepath: Output file path for Excel
        
        Returns:
            Path to generated Excel file
        """
        logger.info(f"Generating staff schedule Excel report: {filepath}")
        
        # Create workbook
        wb = Workbook()
        
        # Summary Sheet
        ws_summary = cast(Worksheet, wb.active)
        ws_summary.title = "Summary"
        
        # Title
        ws_summary['A1'] = "Staff Scheduling Optimization Report"
        ws_summary['A1'].font = Font(size=16, bold=True, color="2C3E50")
        ws_summary['A1'].alignment = Alignment(horizontal='center')
        ws_summary.merge_cells('A1:D1')
        
        # Metadata
        ws_summary['A3'] = "Generated:"
        ws_summary['B3'] = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        ws_summary['A4'] = "Status:"
        ws_summary['B4'] = schedule_data.get('status', 'N/A').upper()
        
        # Key Metrics
        ws_summary['A6'] = "Key Performance Metrics"
        ws_summary['A6'].font = Font(size=14, bold=True, color="2980B9")
        
        metrics = [
            ['Metric', 'Value'],
            ['Fitness Score', schedule_data.get('fitness_score', 0)],
            ['Coverage Rate', f"{schedule_data.get('coverage_rate', 0)*100:.1f}%"],
            ['Cost Efficiency', f"{schedule_data.get('cost_efficiency', 0)*100:.1f}%"],
            ['Staff Utilization', f"{schedule_data.get('staff_utilization', 0)*100:.1f}%"],
        ]
        
        for row_idx, row_data in enumerate(metrics, start=7):
            for col_idx, value in enumerate(row_data, start=1):
                cell = ws_summary.cell(row=row_idx, column=col_idx, value=value)
                if row_idx == 7:  # Header row
                    cell.font = Font(bold=True, color="FFFFFF")
                    cell.fill = PatternFill(start_color="3498DB", end_color="3498DB", fill_type="solid")
                cell.alignment = Alignment(horizontal='center')
                cell.border = Border(
                    left=Side(style='thin'),
                    right=Side(style='thin'),
                    top=Side(style='thin'),
                    bottom=Side(style='thin')
                )
        
        # Auto-adjust column widths
        for col in ['A', 'B', 'C', 'D']:
            ws_summary.column_dimensions[col].width = 20
        
        # Schedule Details Sheet
        if 'schedule' in schedule_data and schedule_data['schedule']:
            ws_schedule = cast(Worksheet, wb.create_sheet("Schedule Details"))
            
            # Headers
            headers = ['Staff Name', 'Department', 'Shift']
            for col_idx, header in enumerate(headers, start=1):
                cell = ws_schedule.cell(row=1, column=col_idx, value=header)
                cell.font = Font(bold=True, color="FFFFFF")
                cell.fill = PatternFill(start_color="2ECC71", end_color="2ECC71", fill_type="solid")
                cell.alignment = Alignment(horizontal='center')
                cell.border = Border(
                    left=Side(style='thin'),
                    right=Side(style='thin'),
                    top=Side(style='thin'),
                    bottom=Side(style='thin')
                )
            
            # Data rows
            for row_idx, item in enumerate(schedule_data['schedule'], start=2):
                ws_schedule.cell(row=row_idx, column=1, value=item.get('staff_name', 'N/A'))
                ws_schedule.cell(row=row_idx, column=2, value=item.get('department', 'N/A'))
                ws_schedule.cell(row=row_idx, column=3, value=item.get('shift', 'N/A'))
                
                # Apply borders and alternating colors
                for col_idx in range(1, 4):
                    cell = ws_schedule.cell(row=row_idx, column=col_idx)
                    cell.border = Border(
                        left=Side(style='thin'),
                        right=Side(style='thin'),
                        top=Side(style='thin'),
                        bottom=Side(style='thin')
                    )
                    if row_idx % 2 == 0:
                        cell.fill = PatternFill(start_color="F2F2F2", end_color="F2F2F2", fill_type="solid")
            
            # Auto-adjust column widths
            for col in ['A', 'B', 'C']:
                ws_schedule.column_dimensions[col].width = 25
        
        # Save workbook
        wb.save(filepath)
        logger.info(f"Excel report generated successfully: {filepath}")
        return filepath
    
    def export_resource_allocation_pdf(self, resource_data: Dict[str, Any], filepath: str) -> str:
        """
        Export resource allocation optimization results to PDF
        
        Args:
            resource_data: Dictionary containing resource allocation information
            filepath: Output file path for PDF
        
        Returns:
            Path to generated PDF file
        """
        logger.info(f"Generating resource allocation PDF report: {filepath}")
        
        doc = SimpleDocTemplate(filepath, pagesize=letter)
        story = []
        
        # Title
        title = Paragraph("Resource Allocation Optimization Report", self.styles['CustomTitle'])
        story.append(title)
        story.append(Spacer(1, 0.2*inch))
        
        # Metadata
        timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        meta_text = f"<b>Generated:</b> {timestamp}<br/><b>Status:</b> {resource_data.get('status', 'N/A').upper()}"
        story.append(Paragraph(meta_text, self.styles['Normal']))
        story.append(Spacer(1, 0.3*inch))
        
        # Key Metrics Section
        story.append(Paragraph("Optimization Metrics", self.styles['SectionHeader']))
        
        metrics_data = [
            ['Metric', 'Value'],
            ['Average Efficiency', f"{resource_data.get('avg_efficiency', 0)*100:.1f}%"],
            ['Total Allocations', str(resource_data.get('total_allocations', 0))],
            ['Optimization Score', f"{resource_data.get('optimization_score', 0):.2f}"],
        ]
        
        metrics_table = Table(metrics_data, colWidths=[3*inch, 2*inch])
        metrics_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#E67E22')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 12),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 10),
        ]))
        
        story.append(metrics_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Allocation Details
        if 'allocations' in resource_data and resource_data['allocations']:
            story.append(Paragraph("Resource Allocations", self.styles['SectionHeader']))
            
            allocations = resource_data['allocations'][:30]  # Limit for PDF
            
            alloc_table_data = [['Resource', 'Type', 'Department', 'Utilization']]
            for item in allocations:
                alloc_table_data.append([
                    item.get('resource_name', 'N/A'),
                    item.get('resource_type', 'N/A'),
                    item.get('department', 'N/A'),
                    f"{item.get('utilization', 0)*100:.1f}%"
                ])
            
            alloc_table = Table(alloc_table_data, colWidths=[2*inch, 1.5*inch, 2*inch, 1*inch])
            alloc_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#E67E22')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 10),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('BACKGROUND', (0, 1), (-1, -1), colors.white),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
                ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
                ('FONTSIZE', (0, 1), (-1, -1), 9),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.lightgrey]),
            ]))
            
            story.append(alloc_table)
        
        # Build PDF
        doc.build(story)
        logger.info(f"PDF report generated successfully: {filepath}")
        return filepath
    
    def export_resource_allocation_excel(self, resource_data: Dict[str, Any], filepath: str) -> str:
        """
        Export resource allocation optimization results to Excel
        
        Args:
            resource_data: Dictionary containing resource allocation information
            filepath: Output file path for Excel
        
        Returns:
            Path to generated Excel file
        """
        logger.info(f"Generating resource allocation Excel report: {filepath}")
        
        wb = Workbook()
        
        # Summary Sheet
        ws_summary = cast(Worksheet, wb.active)
        ws_summary.title = "Summary"
        
        # Title
        ws_summary['A1'] = "Resource Allocation Optimization Report"
        ws_summary['A1'].font = Font(size=16, bold=True, color="2C3E50")
        ws_summary['A1'].alignment = Alignment(horizontal='center')
        ws_summary.merge_cells('A1:D1')
        
        # Metadata
        ws_summary['A3'] = "Generated:"
        ws_summary['B3'] = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        ws_summary['A4'] = "Status:"
        ws_summary['B4'] = resource_data.get('status', 'N/A').upper()
        
        # Key Metrics
        ws_summary['A6'] = "Optimization Metrics"
        ws_summary['A6'].font = Font(size=14, bold=True, color="E67E22")
        
        metrics = [
            ['Metric', 'Value'],
            ['Average Efficiency', f"{resource_data.get('avg_efficiency', 0)*100:.1f}%"],
            ['Total Allocations', resource_data.get('total_allocations', 0)],
            ['Optimization Score', resource_data.get('optimization_score', 0)],
        ]
        
        for row_idx, row_data in enumerate(metrics, start=7):
            for col_idx, value in enumerate(row_data, start=1):
                cell = ws_summary.cell(row=row_idx, column=col_idx, value=value)
                if row_idx == 7:
                    cell.font = Font(bold=True, color="FFFFFF")
                    cell.fill = PatternFill(start_color="E67E22", end_color="E67E22", fill_type="solid")
                cell.alignment = Alignment(horizontal='center')
                cell.border = Border(
                    left=Side(style='thin'),
                    right=Side(style='thin'),
                    top=Side(style='thin'),
                    bottom=Side(style='thin')
                )
        
        # Auto-adjust column widths
        for col in ['A', 'B', 'C', 'D']:
            ws_summary.column_dimensions[col].width = 20
        
        # Allocation Details Sheet
        if 'allocations' in resource_data and resource_data['allocations']:
            ws_alloc = cast(Worksheet, wb.create_sheet("Allocation Details"))
            
            # Headers
            headers = ['Resource Name', 'Type', 'Department', 'Utilization']
            for col_idx, header in enumerate(headers, start=1):
                cell = ws_alloc.cell(row=1, column=col_idx, value=header)
                cell.font = Font(bold=True, color="FFFFFF")
                cell.fill = PatternFill(start_color="E67E22", end_color="E67E22", fill_type="solid")
                cell.alignment = Alignment(horizontal='center')
                cell.border = Border(
                    left=Side(style='thin'),
                    right=Side(style='thin'),
                    top=Side(style='thin'),
                    bottom=Side(style='thin')
                )
            
            # Data rows
            for row_idx, item in enumerate(resource_data['allocations'], start=2):
                ws_alloc.cell(row=row_idx, column=1, value=item.get('resource_name', 'N/A'))
                ws_alloc.cell(row=row_idx, column=2, value=item.get('resource_type', 'N/A'))
                ws_alloc.cell(row=row_idx, column=3, value=item.get('department', 'N/A'))
                ws_alloc.cell(row=row_idx, column=4, value=f"{item.get('utilization', 0)*100:.1f}%")
                
                # Apply borders and alternating colors
                for col_idx in range(1, 5):
                    cell = ws_alloc.cell(row=row_idx, column=col_idx)
                    cell.border = Border(
                        left=Side(style='thin'),
                        right=Side(style='thin'),
                        top=Side(style='thin'),
                        bottom=Side(style='thin')
                    )
                    if row_idx % 2 == 0:
                        cell.fill = PatternFill(start_color="F2F2F2", end_color="F2F2F2", fill_type="solid")
            
            # Auto-adjust column widths
            for col in ['A', 'B', 'C', 'D']:
                ws_alloc.column_dimensions[col].width = 25
        
        # Save workbook
        wb.save(filepath)
        logger.info(f"Excel report generated successfully: {filepath}")
        return filepath
    
    def export_dashboard_metrics_pdf(self, metrics_data: Dict[str, Any], filepath: str) -> str:
        """
        Export dashboard metrics to PDF
        
        Args:
            metrics_data: Dictionary containing dashboard metrics
            filepath: Output file path for PDF
        
        Returns:
            Path to generated PDF file
        """
        logger.info(f"Generating dashboard metrics PDF report: {filepath}")
        
        doc = SimpleDocTemplate(filepath, pagesize=letter)
        story = []
        
        # Title
        title = Paragraph("Hospital Dashboard Metrics Report", self.styles['CustomTitle'])
        story.append(title)
        story.append(Spacer(1, 0.2*inch))
        
        # Metadata
        timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        meta_text = f"<b>Generated:</b> {timestamp}"
        story.append(Paragraph(meta_text, self.styles['Normal']))
        story.append(Spacer(1, 0.3*inch))
        
        # Departments Section
        if 'departments' in metrics_data:
            story.append(Paragraph("Department Statistics", self.styles['SectionHeader']))
            dept_data = [
                ['Metric', 'Value'],
                ['Total Departments', str(metrics_data['departments'].get('total', 0))],
                ['Active Departments', str(metrics_data['departments'].get('active', 0))],
            ]
            dept_table = self._create_metrics_table(dept_data, colors.HexColor('#9B59B6'))
            story.append(dept_table)
            story.append(Spacer(1, 0.2*inch))
        
        # Staff Section
        if 'staff' in metrics_data:
            story.append(Paragraph("Staff Statistics", self.styles['SectionHeader']))
            staff_data = [
                ['Metric', 'Value'],
                ['Total Staff', str(metrics_data['staff'].get('total', 0))],
                ['Active Staff', str(metrics_data['staff'].get('active', 0))],
            ]
            staff_table = self._create_metrics_table(staff_data, colors.HexColor('#3498DB'))
            story.append(staff_table)
            story.append(Spacer(1, 0.2*inch))
        
        # Patients Section
        if 'patients' in metrics_data:
            story.append(Paragraph("Patient Statistics", self.styles['SectionHeader']))
            patient_data = [
                ['Metric', 'Value'],
                ['Total Patients', str(metrics_data['patients'].get('total', 0))],
                ['Current Load', f"{metrics_data['patients'].get('current_load', 0)*100:.1f}%"],
            ]
            patient_table = self._create_metrics_table(patient_data, colors.HexColor('#E74C3C'))
            story.append(patient_table)
            story.append(Spacer(1, 0.2*inch))
        
        # Resources Section
        if 'resources' in metrics_data:
            story.append(Paragraph("Resource Statistics", self.styles['SectionHeader']))
            resource_data = [
                ['Metric', 'Value'],
                ['Total Resources', str(metrics_data['resources'].get('total', 0))],
                ['Available Resources', str(metrics_data['resources'].get('available', 0))],
            ]
            resource_table = self._create_metrics_table(resource_data, colors.HexColor('#2ECC71'))
            story.append(resource_table)
        
        # Build PDF
        doc.build(story)
        logger.info(f"PDF report generated successfully: {filepath}")
        return filepath
    
    def export_dashboard_metrics_excel(self, metrics_data: Dict[str, Any], filepath: str) -> str:
        """
        Export dashboard metrics to Excel
        
        Args:
            metrics_data: Dictionary containing dashboard metrics
            filepath: Output file path for Excel
        
        Returns:
            Path to generated Excel file
        """
        logger.info(f"Generating dashboard metrics Excel report: {filepath}")
        
        wb = Workbook()
        ws = cast(Worksheet, wb.active)
        ws.title = "Dashboard Metrics"
        
        # Title
        ws['A1'] = "Hospital Dashboard Metrics Report"
        ws['A1'].font = Font(size=16, bold=True, color="2C3E50")
        ws['A1'].alignment = Alignment(horizontal='center')
        ws.merge_cells('A1:B1')
        
        # Metadata
        ws['A3'] = "Generated:"
        ws['B3'] = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        
        current_row = 5
        
        # Add each section
        sections = [
            ('Department Statistics', 'departments', ['total', 'active']),
            ('Staff Statistics', 'staff', ['total', 'active']),
            ('Patient Statistics', 'patients', ['total', 'current_load']),
            ('Resource Statistics', 'resources', ['total', 'available']),
            ('Utilization Metrics', 'utilization', ['average']),
            ('Efficiency Metrics', 'efficiency', ['overall']),
        ]
        
        for section_name, section_key, fields in sections:
            if section_key in metrics_data:
                ws[f'A{current_row}'] = section_name
                ws[f'A{current_row}'].font = Font(size=12, bold=True, color="2980B9")
                current_row += 1
                
                section_data = metrics_data[section_key]
                for field in fields:
                    if field in section_data:
                        ws[f'A{current_row}'] = field.replace('_', ' ').title()
                        value = section_data[field]
                        if isinstance(value, float) and field in ['current_load', 'average', 'overall']:
                            ws[f'B{current_row}'] = f"{value*100:.1f}%"
                        else:
                            ws[f'B{current_row}'] = value
                        current_row += 1
                
                current_row += 1  # Add spacing between sections
        
        # Format columns
        ws.column_dimensions['A'].width = 25
        ws.column_dimensions['B'].width = 20
        
        # Save workbook
        wb.save(filepath)
        logger.info(f"Excel report generated successfully: {filepath}")
        return filepath
    
    def _create_metrics_table(self, data: List[List], header_color):
        """Helper method to create a styled metrics table for PDF"""
        table = Table(data, colWidths=[3*inch, 2*inch])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), header_color),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 11),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 10),
        ]))
        return table


# Convenience functions for easy import
def export_to_pdf(data: Dict[str, Any], report_type: str, output_dir: Optional[str] = None) -> str:
    """
    Export data to PDF format
    
    Args:
        data: Dictionary containing report data
        report_type: Type of report ('staff_schedule', 'resource_allocation', 'dashboard_metrics')
        output_dir: Output directory (defaults to project output folder)
    
    Returns:
        Path to generated PDF file
    """
    if output_dir is None:
        output_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'output')
    
    os.makedirs(output_dir, exist_ok=True)
    
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    filename = f"{report_type}_{timestamp}.pdf"
    filepath = os.path.join(output_dir, filename)
    
    exporter = ReportExporter()
    
    if report_type == 'staff_schedule':
        return exporter.export_staff_schedule_pdf(data, filepath)
    elif report_type == 'resource_allocation':
        return exporter.export_resource_allocation_pdf(data, filepath)
    elif report_type == 'dashboard_metrics':
        return exporter.export_dashboard_metrics_pdf(data, filepath)
    else:
        raise ValueError(f"Unknown report type: {report_type}")


def export_to_excel(data: Dict[str, Any], report_type: str, output_dir: Optional[str] = None) -> str:
    """
    Export data to Excel format
    
    Args:
        data: Dictionary containing report data
        report_type: Type of report ('staff_schedule', 'resource_allocation', 'dashboard_metrics')
        output_dir: Output directory (defaults to project output folder)
    
    Returns:
        Path to generated Excel file
    """
    if output_dir is None:
        output_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'output')
    
    os.makedirs(output_dir, exist_ok=True)
    
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    filename = f"{report_type}_{timestamp}.xlsx"
    filepath = os.path.join(output_dir, filename)
    
    exporter = ReportExporter()
    
    if report_type == 'staff_schedule':
        return exporter.export_staff_schedule_excel(data, filepath)
    elif report_type == 'resource_allocation':
        return exporter.export_resource_allocation_excel(data, filepath)
    elif report_type == 'dashboard_metrics':
        return exporter.export_dashboard_metrics_excel(data, filepath)
    else:
        raise ValueError(f"Unknown report type: {report_type}")
