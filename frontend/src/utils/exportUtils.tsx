/**
 * Export Utilities for Hospital Optimization System
 * Provides functions to export data as PDF and Excel from React frontend
 */
import React from 'react';

export type ExportFormat = 'pdf' | 'excel';

interface ExportOptions {
  format: ExportFormat;
  endpoint: string;
  filename: string;
}

/**
 * Export data by calling backend API
 */
export const exportReport = async (
  format: ExportFormat,
  reportType: 'staff-schedule' | 'resource-allocation' | 'dashboard-metrics'
): Promise<void> => {
  try {
    // Show loading toast
    const toastId = showToast('loading', `Generating ${format.toUpperCase()} report...`);

    const response = await fetch(`/api/export/${reportType}/${format}`);
    
    if (!response.ok) {
      throw new Error(`Export failed: ${response.statusText}`);
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    const extension = format === 'pdf' ? 'pdf' : 'xlsx';
    const timestamp = new Date().toISOString().split('T')[0];
    link.download = `${reportType}_${timestamp}.${extension}`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    // Hide loading and show success
    hideToast(toastId);
    showToast('success', `${format.toUpperCase()} report downloaded successfully!`);
  } catch (error) {
    console.error('Export error:', error);
    showToast('error', `Failed to export ${format.toUpperCase()} report. Please try again.`);
    throw error;
  }
};

/**
 * Show a toast notification
 */
let toastCounter = 0;
const activeToasts = new Map<string, HTMLElement>();

const showToast = (type: 'loading' | 'success' | 'error', message: string): string => {
  const toastId = `toast-${++toastCounter}`;
  
  const toast = document.createElement('div');
  toast.id = toastId;
  toast.className = `toast toast--${type}`;
  toast.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    padding: 16px 24px;
    background: ${type === 'loading' ? '#2196F3' : type === 'success' ? '#4CAF50' : '#f44336'};
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    display: flex;
    align-items: center;
    gap: 12px;
    z-index: 10000;
    animation: slideIn 0.3s ease-out;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-size: 14px;
  `;

  const icon = document.createElement('span');
  icon.innerHTML = type === 'loading' 
    ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>'
    : type === 'success'
    ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>'
    : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
  
  if (type === 'loading') {
    icon.style.animation = 'spin 1s linear infinite';
  }

  const text = document.createElement('span');
  text.textContent = message;

  toast.appendChild(icon);
  toast.appendChild(text);
  document.body.appendChild(toast);

  activeToasts.set(toastId, toast);

  // Add CSS animations if not already present
  if (!document.getElementById('toast-styles')) {
    const style = document.createElement('style');
    style.id = 'toast-styles';
    style.textContent = `
      @keyframes slideIn {
        from {
          transform: translateX(400px);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      @keyframes slideOut {
        from {
          transform: translateX(0);
          opacity: 1;
        }
        to {
          transform: translateX(400px);
          opacity: 0;
        }
      }
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
  }

  return toastId;
};

const hideToast = (toastId: string): void => {
  const toast = activeToasts.get(toastId);
  if (toast) {
    toast.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => {
      toast.remove();
      activeToasts.delete(toastId);
    }, 300);
  }
};

/**
 * Export staff schedule report
 */
export const exportStaffSchedule = async (format: ExportFormat): Promise<void> => {
  return exportReport(format, 'staff-schedule');
};

/**
 * Export resource allocation report
 */
export const exportResourceAllocation = async (format: ExportFormat): Promise<void> => {
  return exportReport(format, 'resource-allocation');
};

/**
 * Export dashboard metrics report
 */
export const exportDashboardMetrics = async (format: ExportFormat): Promise<void> => {
  return exportReport(format, 'dashboard-metrics');
};

/**
 * Export dropdown menu component
 */
interface ExportDropdownProps {
  onExport: (format: ExportFormat) => void;
  label?: string;
  className?: string;
}

export const ExportDropdown: React.FC<ExportDropdownProps> = ({ 
  onExport, 
  label = 'Export',
  className = ''
}) => {
  const [isOpen, setIsOpen] = React.useState(false);

  const handleExport = (format: ExportFormat) => {
    setIsOpen(false);
    onExport(format);
  };

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (isOpen && !(e.target as Element).closest('.export-dropdown')) {
        setIsOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isOpen]);

  return (
    <div className={`export-dropdown ${className}`} style={{ position: 'relative' }}>
      <button 
        className="btn-secondary"
        onClick={() => setIsOpen(!isOpen)}
        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        {label}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>

      {isOpen && (
        <div 
          className="export-dropdown__menu"
          style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            marginTop: '8px',
            background: 'white',
            border: '1px solid #e0e0e0',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            minWidth: '180px',
            zIndex: 1000,
            overflow: 'hidden'
          }}
        >
          <button
            onClick={() => handleExport('pdf')}
            style={{
              width: '100%',
              padding: '12px 16px',
              border: 'none',
              background: 'white',
              textAlign: 'left',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              fontSize: '14px',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#d32f2f" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            Export as PDF
          </button>
          <button
            onClick={() => handleExport('excel')}
            style={{
              width: '100%',
              padding: '12px 16px',
              border: 'none',
              background: 'white',
              textAlign: 'left',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              fontSize: '14px',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#217346" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            Export as Excel
          </button>
        </div>
      )}
    </div>
  );
};
