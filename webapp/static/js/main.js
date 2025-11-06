// Hospital Optimization System - Main JavaScript

// Global variables and configuration
const HospitalOptimization = {
    config: {
        apiBaseUrl: '/api',
        refreshInterval: 30000, // 30 seconds
        chartColors: {
            primary: '#007bff',
            success: '#28a745',
            info: '#17a2b8',
            warning: '#ffc107',
            danger: '#dc3545',
            secondary: '#6c757d'
        },
        animations: {
            duration: 750,
            easing: 'ease-in-out'
        }
    },
    state: {
        isOptimizing: false,
        lastRefresh: null,
        activeTab: null
    }
};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    console.log('Initializing Hospital Optimization System...');
    
    // Set up global event listeners
    setupGlobalEventListeners();
    
    // Initialize navigation
    initializeNavigation();
    
    // Initialize tooltips and popovers
    initializeBootstrapComponents();
    
    // Check system status
    checkSystemStatus();
    
    // Set up auto-refresh for dashboard
    if (window.location.pathname === '/dashboard') {
        setupAutoRefresh();
    }
    
    console.log('Hospital Optimization System initialized successfully');
}

function setupGlobalEventListeners() {
    // Handle global key shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + R for refresh
        if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
            e.preventDefault();
            refreshCurrentPage();
        }
        
        // Escape key to close modals
        if (e.key === 'Escape') {
            closeActiveModals();
        }
    });
    
    // Handle window resize for charts
    window.addEventListener('resize', debounce(function() {
        resizeCharts();
    }, 250));
    
    // Handle visibility change for auto-refresh
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            pauseAutoRefresh();
        } else {
            resumeAutoRefresh();
        }
    });
}

function initializeNavigation() {
    // Set active navigation item
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && currentPath.includes(href) && href !== '/') {
            link.classList.add('active');
        } else if (currentPath === '/' && href === '/') {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

function initializeBootstrapComponents() {
    // Initialize tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function(tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
    
    // Initialize popovers
    const popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
    popoverTriggerList.map(function(popoverTriggerEl) {
        return new bootstrap.Popover(popoverTriggerEl);
    });
}

// System status checking
function checkSystemStatus() {
    fetch(`${HospitalOptimization.config.apiBaseUrl}/status`)
        .then(response => response.json())
        .then(data => {
            updateSystemStatusIndicator(data);
        })
        .catch(error => {
            console.error('Failed to check system status:', error);
            updateSystemStatusIndicator({ status: 'error', message: 'Connection failed' });
        });
}

function updateSystemStatusIndicator(status) {
    let statusIndicator = document.getElementById('system-status-indicator');
    if (!statusIndicator) {
        // Create status indicator if it doesn't exist
        statusIndicator = createSystemStatusIndicator();
    }
    
    // Update indicator based on status
    if (status.spark_initialized && status.optimizer_ready && status.data_available) {
        statusIndicator.className = 'system-status-indicator status-healthy';
        statusIndicator.title = 'System is operational';
    } else if (status.status === 'error') {
        statusIndicator.className = 'system-status-indicator status-error';
        statusIndicator.title = 'System error: ' + status.message;
    } else {
        statusIndicator.className = 'system-status-indicator status-warning';
        statusIndicator.title = 'System is initializing';
    }
}

function createSystemStatusIndicator() {
    const indicator = document.createElement('div');
    indicator.id = 'system-status-indicator';
    indicator.className = 'system-status-indicator';
    
    // Add to navbar
    const navbar = document.querySelector('.navbar-nav');
    if (navbar) {
        const li = document.createElement('li');
        li.className = 'nav-item';
        li.appendChild(indicator);
        navbar.appendChild(li);
    }
    
    return indicator;
}

// Auto-refresh functionality
let refreshInterval;

function setupAutoRefresh() {
    refreshInterval = setInterval(function() {
        if (!HospitalOptimization.state.isOptimizing && !document.hidden) {
            refreshDashboardData();
        }
    }, HospitalOptimization.config.refreshInterval);
}

function pauseAutoRefresh() {
    if (refreshInterval) {
        clearInterval(refreshInterval);
        refreshInterval = null;
    }
}

function resumeAutoRefresh() {
    if (!refreshInterval && window.location.pathname === '/dashboard') {
        setupAutoRefresh();
    }
}

function refreshDashboardData() {
    // This function would be implemented by dashboard-specific code
    if (typeof updateMetrics === 'function') {
        updateMetrics();
    }
    if (typeof loadCharts === 'function') {
        loadCharts();
    }
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

function formatNumber(num, decimals = 0) {
    if (num === null || num === undefined) return '0';
    return num.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function formatDate(date) {
    if (!date) return '--';
    return new Date(date).toLocaleDateString();
}

function formatDateTime(date) {
    if (!date) return '--';
    return new Date(date).toLocaleString();
}

function formatDuration(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
        return `${minutes}m ${secs}s`;
    } else {
        return `${secs}s`;
    }
}

// Animation utilities
function animateValue(element, start, end, duration = 1000) {
    if (!element) return;
    
    const startTimestamp = performance.now();
    const step = (timestamp) => {
        const elapsed = timestamp - startTimestamp;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function
        const easedProgress = easeOutCubic(progress);
        const current = start + (end - start) * easedProgress;
        
        element.textContent = Math.floor(current);
        
        if (progress < 1) {
            requestAnimationFrame(step);
        }
    };
    
    requestAnimationFrame(step);
}

function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

function fadeIn(element, duration = 300) {
    element.style.opacity = 0;
    element.style.display = 'block';
    
    const start = performance.now();
    const fade = (timestamp) => {
        const elapsed = timestamp - start;
        const progress = Math.min(elapsed / duration, 1);
        
        element.style.opacity = progress;
        
        if (progress < 1) {
            requestAnimationFrame(fade);
        }
    };
    
    requestAnimationFrame(fade);
}

function fadeOut(element, duration = 300) {
    const start = performance.now();
    const fade = (timestamp) => {
        const elapsed = timestamp - start;
        const progress = Math.min(elapsed / duration, 1);
        
        element.style.opacity = 1 - progress;
        
        if (progress >= 1) {
            element.style.display = 'none';
        } else {
            requestAnimationFrame(fade);
        }
    };
    
    requestAnimationFrame(fade);
}

// Chart utilities
function resizeCharts() {
    // Resize Plotly charts
    const plotlyCharts = document.querySelectorAll('[id*="chart"]');
    plotlyCharts.forEach(chart => {
        if (window.Plotly && chart._plotly_plot) {
            Plotly.Plots.resize(chart);
        }
    });
}

function getChartColors(count) {
    const colors = Object.values(HospitalOptimization.config.chartColors);
    const result = [];
    
    for (let i = 0; i < count; i++) {
        result.push(colors[i % colors.length]);
    }
    
    return result;
}

// Modal utilities
function closeActiveModals() {
    const activeModals = document.querySelectorAll('.modal.show');
    activeModals.forEach(modal => {
        const modalInstance = bootstrap.Modal.getInstance(modal);
        if (modalInstance) {
            modalInstance.hide();
        }
    });
}

function showModal(modalId) {
    const modalElement = document.getElementById(modalId);
    if (modalElement) {
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
        return modal;
    }
    return null;
}

// Loading states
function showLoadingState(element, message = 'Loading...') {
    if (!element) return;
    
    element.innerHTML = `
        <div class="d-flex justify-content-center align-items-center p-4">
            <div class="text-center">
                <div class="spinner-border text-primary mb-3" role="status"></div>
                <p class="text-muted">${message}</p>
            </div>
        </div>
    `;
}

function hideLoadingState(element) {
    if (!element) return;
    
    const spinner = element.querySelector('.spinner-border');
    if (spinner) {
        element.innerHTML = '';
    }
}

// Error handling
function showError(message, container = null) {
    const errorHtml = `
        <div class="alert alert-danger alert-dismissible fade show" role="alert">
            <i class="fas fa-exclamation-triangle me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    if (container) {
        container.insertAdjacentHTML('afterbegin', errorHtml);
    } else {
        const mainContent = document.querySelector('main') || document.body;
        mainContent.insertAdjacentHTML('afterbegin', errorHtml);
    }
    
    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        const alert = document.querySelector('.alert-danger');
        if (alert) {
            alert.remove();
        }
    }, 5000);
}

function showSuccess(message, container = null) {
    const successHtml = `
        <div class="alert alert-success alert-dismissible fade show" role="alert">
            <i class="fas fa-check-circle me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    if (container) {
        container.insertAdjacentHTML('afterbegin', successHtml);
    } else {
        const mainContent = document.querySelector('main') || document.body;
        mainContent.insertAdjacentHTML('afterbegin', successHtml);
    }
    
    // Auto-dismiss after 3 seconds
    setTimeout(() => {
        const alert = document.querySelector('.alert-success');
        if (alert) {
            alert.remove();
        }
    }, 3000);
}

// Page-specific utilities
function refreshCurrentPage() {
    const path = window.location.pathname;
    
    switch (path) {
        case '/dashboard':
            if (typeof refreshDashboard === 'function') {
                refreshDashboard();
            }
            break;
        case '/staff-scheduling':
            if (typeof loadScheduleData === 'function') {
                loadScheduleData();
            }
            break;
        case '/resource-allocation':
            if (typeof loadResourceData === 'function') {
                loadResourceData();
            }
            break;
        case '/patient-flow':
            if (typeof refreshPatientData === 'function') {
                refreshPatientData();
            }
            break;
        case '/demand-forecast':
            if (typeof refreshForecastData === 'function') {
                refreshForecastData();
            }
            break;
        default:
            window.location.reload();
    }
}

// Export utilities for use in other scripts
window.HospitalOptimization = HospitalOptimization;
window.showLoadingState = showLoadingState;
window.hideLoadingState = hideLoadingState;
window.showError = showError;
window.showSuccess = showSuccess;
window.formatNumber = formatNumber;
window.formatCurrency = formatCurrency;
window.formatDate = formatDate;
window.formatDateTime = formatDateTime;
window.animateValue = animateValue;
window.fadeIn = fadeIn;
window.fadeOut = fadeOut;
window.showModal = showModal;
window.getChartColors = getChartColors;