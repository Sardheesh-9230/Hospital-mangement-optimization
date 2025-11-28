// API service for connecting React frontend with Flask backend
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

interface ApiResponse<T> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
  error?: string;
}

interface HospitalMetrics {
  staff_count: number;
  patient_count: number;
  resource_count: number;
  avg_utilization: number;
  system_status: string;
  last_updated: string;
}

interface ChartData {
  chart?: string; // base64 encoded image (deprecated)
  data?: any[]; // chart data for React components
}

interface ForecastRequest {
  horizon_days?: number;
  model_type?: string;
  chart_type?: 'line' | 'area' | 'confidence';
}

interface ForecastResponse {
  status: 'success' | 'error';
  forecast?: {
    historical: {
      dates: string[];
      values: number[];
    };
    forecast: {
      dates: string[];
      values: number[];
    };
    confidence_bands?: {
      upper: number[];
      lower: number[];
    };
    daily_forecasts: Array<{
      date: string;
      predicted_volume: number;
      confidence_range: {
        lower: number;
        upper: number;
      };
      capacity_utilization: number;
      recommendations: string;
    }>;
    chart: string;
  };
  summary?: {
    predicted_volume: number;
    capacity_utilization: number;
    accuracy: number;
    peak_day: string;
  };
  department_forecasts?: Array<{
    department: string;
    current: number;
    predicted: number;
  }>;
  resource_requirements?: Array<{
    resource_type: string;
    required_amount: number;
  }>;
  model_performance?: {
    mae: number;
    rmse: number;
    r2: number;
    confidence: number;
  };
  alerts?: Array<{
    severity: string;
    title: string;
    message: string;
  }>;
  message?: string;
}

class HospitalAPI {
  private isBackendAvailable: boolean = false;
  private backendCheckTimeout: number = 5000; // 5 seconds timeout

  private async fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.backendCheckTimeout);
      
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        signal: controller.signal,
        ...options,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
      }

      const data = await response.json();
      this.isBackendAvailable = true;
      return data;
    } catch (error) {
      this.isBackendAvailable = false;
      console.error(`API Error (${endpoint}):`, error);
      
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Backend connection timeout. Please check if Flask server is running.');
        } else if (error.message.includes('Failed to fetch')) {
          throw new Error('Cannot connect to backend. Please ensure Flask server is running at http://localhost:5000');
        }
      }
      throw error;
    }
  }

  // Health check method
  async checkBackendHealth(): Promise<{ available: boolean; message: string }> {
    try {
      await this.fetchAPI('/api/health');
      return { available: true, message: 'Backend is healthy' };
    } catch (error) {
      return { 
        available: false, 
        message: error instanceof Error ? error.message : 'Unknown error occurred' 
      };
    }
  }

  // Get backend status
  isBackendHealthy(): boolean {
    return this.isBackendAvailable;
  }

  // Dashboard APIs
  async getMetrics(): Promise<HospitalMetrics> {
    return this.fetchAPI<HospitalMetrics>('/api/metrics');
  }

  async getStaffDistributionChart(): Promise<ChartData> {
    return this.fetchAPI<ChartData>('/api/charts/staff-distribution');
  }

  async getResourceUtilizationChart(): Promise<ChartData> {
    return this.fetchAPI<ChartData>('/api/charts/resource-utilization');
  }

  // New methods for React chart data
  async getStaffDistributionData(): Promise<any[]> {
    const response = await this.fetchAPI<{data: any[]}>('/api/charts/staff-distribution-data');
    return response.data || [];
  }

  async getResourceUtilizationData(): Promise<any[]> {
    const response = await this.fetchAPI<{data: any[]}>('/api/charts/resource-utilization-data');
    return response.data || [];
  }

  // Staff Optimization APIs
  async optimizeStaff(): Promise<any> {
    return this.fetchAPI('/api/optimize/staff', {
      method: 'POST',
    });
  }

  async getCurrentStaff(): Promise<any> {
    return this.fetchAPI('/api/staff/current');
  }

  // Resource Optimization APIs
  async optimizeResources(): Promise<any> {
    return this.fetchAPI('/api/optimize/resources', {
      method: 'POST',
    });
  }

  // Demand Forecasting APIs
  async getHistoricalDemand(): Promise<any> {
    return this.fetchAPI('/api/demand-forecast/historical');
  }

  async generateForecast(request: ForecastRequest): Promise<ForecastResponse> {
    return this.fetchAPI<ForecastResponse>('/api/demand-forecast/generate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async getForecastHistory(): Promise<any> {
    return this.fetchAPI('/api/demand-forecast/history');
  }

  // System APIs
  async getStatus(): Promise<any> {
    return this.fetchAPI('/api/status');
  }

  async initializeSystem(): Promise<any> {
    return this.fetchAPI('/api/initialize', {
      method: 'POST',
    });
  }

  async getSettings(): Promise<any> {
    return this.fetchAPI('/api/settings');
  }
}

// Create and export a singleton instance
export const hospitalAPI = new HospitalAPI();

// Export types for use in components
export type {
  HospitalMetrics,
  ChartData,
  ForecastRequest,
  ForecastResponse,
  ApiResponse,
};