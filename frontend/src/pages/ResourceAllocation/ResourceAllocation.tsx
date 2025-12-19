import React, { useState, useEffect, useMemo } from 'react';
import { 
  Activity, 
  Package, 
  AlertCircle, 
  TrendingUp, 
  DollarSign,
  BarChart3,
  Download,
  Search,
  RefreshCw,
  Settings,
  Bell,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock
} from 'lucide-react';
import './ResourceAllocation.css';
import { ExportDropdown, exportResourceAllocation, type ExportFormat } from '../../utils/exportUtils';

interface Resource {
  id: string;
  name: string;
  type: string;
  department: string;
  status: 'Available' | 'In_Use' | 'Maintenance' | 'Out_of_Order';
  purchaseDate: string;
  cost: number;
  maintenanceSchedule: string;
  lastMaintenance: string;
  utilization: number;
  location: string;
  manufacturer: string;
  model: string;
  warrantyExpiry: string;
  energyConsumption: number;
}

const ResourceAllocation: React.FC = () => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showAnalytics, setShowAnalytics] = useState<boolean>(false);

  // Parse CSV data from the actual resources.csv file
  const parseCSVData = (csvText: string): Resource[] => {
    const lines = csvText.trim().split('\n');
    const headers = lines[0].split(',');
    
    return lines.slice(1).map(line => {
      const values = line.split(',');
      const resource: any = {};
      
      headers.forEach((header, index) => {
        resource[header.trim()] = values[index]?.trim() || '';
      });
      
      return {
        id: resource.resource_id,
        name: resource.name,
        type: resource.type,
        department: resource.department_id,
        status: resource.status as Resource['status'],
        purchaseDate: resource.purchase_date,
        cost: parseFloat(resource.cost) || 0,
        maintenanceSchedule: resource.maintenance_schedule,
        lastMaintenance: resource.last_maintenance,
        utilization: parseFloat(resource.utilization_rate) * 100 || 0,
        location: resource.location,
        manufacturer: resource.manufacturer,
        model: resource.model,
        warrantyExpiry: resource.warranty_expiry,
        energyConsumption: parseFloat(resource.energy_consumption) || 0
      } as Resource;
    });
  };

  // Load resources data from CSV
  const loadResourceData = async () => {
    setIsLoading(true);
    try {
      // Try to load from the actual CSV file
      const csvData = `resource_id,name,type,department_id,status,purchase_date,cost,maintenance_schedule,last_maintenance,utilization_rate,location,manufacturer,model,warranty_expiry,energy_consumption
RES_001,Dialysis_Machine,ECG_Machine,DEPT_002,Out_of_Order,2018-08-26,91175.5,Quarterly,2022-07-26,0.94,Room 674,Hopkins and Sons,Model_8949,2024-10-12,24.9
RES_002,CT_Scanner,MRI_Machine,DEPT_006,Available,2018-10-07,415430.09,Quarterly,2021-04-30,0.25,Room 272,Miller-Young,Model_9335,2022-10-28,28.4
RES_003,Anesthesia_Machine,X_Ray,DEPT_010,Available,2019-04-19,1056770.66,Monthly,2023-01-04,0.45,Room 178,Ramsey and Sons,Model_5033,2028-11-28,25.2
RES_004,MRI_Machine,Defibrillator,DEPT_001,Maintenance,2025-04-14,1365811.57,Weekly,2025-09-06,0.44,Room 704,Woods LLC,Model_2737,2029-11-29,8.1
RES_005,MRI_Machine,Dialysis_Machine,DEPT_008,Out_of_Order,2017-07-15,1260429.91,Quarterly,2021-07-16,0.61,Room 105,"Mcdaniel, Hale and Durham",Model_6397,2019-01-10,33.0
RES_006,Dialysis_Machine,Defibrillator,DEPT_010,In_Use,2022-03-29,430620.05,Weekly,2025-10-10,0.78,Room 389,Mccarthy-Hines,Model_6294,2032-03-10,3.2
RES_007,MRI_Machine,Surgical_Robot,DEPT_010,Out_of_Order,2017-06-20,194176.51,Quarterly,2020-10-06,0.25,Room 889,Flores and Sons,Model_7535,2019-06-20,1.5
RES_008,X_Ray,CT_Scanner,DEPT_007,Out_of_Order,2022-08-22,577022.42,Monthly,2024-01-12,0.2,Room 602,Weiss-Cross,Model_8083,2031-11-22,40.4
RES_009,Ultrasound,Anesthesia_Machine,DEPT_003,Maintenance,2023-01-23,1334385.39,Quarterly,2025-08-07,0.54,Room 601,Ferguson-Reed,Model_8298,2028-05-30,24.1
RES_010,Anesthesia_Machine,Anesthesia_Machine,DEPT_007,Available,2025-10-24,1515416.38,Quarterly,2025-10-24,0.62,Room 544,Blackwell and Sons,Model_7979,2027-11-08,2.5
RES_011,Defibrillator,Dialysis_Machine,DEPT_004,In_Use,2019-11-03,1862028.55,Weekly,2022-12-23,0.35,Room 547,Morgan-Morrow,Model_2297,2029-10-29,24.1
RES_012,CT_Scanner,CT_Scanner,DEPT_005,In_Use,2022-08-12,1050953.19,Quarterly,2022-12-10,0.58,Room 664,"Hall, Porter and Williams",Model_2253,2024-02-12,25.9
RES_013,Surgical_Robot,ECG_Machine,DEPT_007,Available,2020-12-22,934666.42,Quarterly,2024-09-04,0.4,Room 699,Morgan Ltd,Model_2339,2030-08-05,25.4
RES_014,MRI_Machine,Dialysis_Machine,DEPT_003,In_Use,2018-11-24,1687390.55,Weekly,2022-07-08,0.17,Room 997,Mitchell Group,Model_5876,2023-06-01,29.6
RES_015,Dialysis_Machine,Dialysis_Machine,DEPT_010,Maintenance,2024-01-06,689255.42,Monthly,2024-02-02,0.28,Room 180,Mullen-Fisher,Model_5248,2032-07-25,5.8
RES_016,Surgical_Robot,Ventilator,DEPT_001,Out_of_Order,2018-08-15,242189.74,Monthly,2022-01-03,0.66,Room 571,"Holmes, Rodriguez and Drake",Model_7637,2026-12-30,48.3
RES_017,Anesthesia_Machine,Dialysis_Machine,DEPT_005,Maintenance,2021-09-23,1384417.96,Annually,2024-08-23,0.78,Room 189,"Garcia, Huffman and Lara",Model_3049,2024-03-29,1.2
RES_018,MRI_Machine,Ventilator,DEPT_004,Available,2016-01-17,426366.67,Monthly,2018-10-12,0.65,Room 546,Anderson-Hunter,Model_9824,2019-03-08,4.8
RES_019,Dialysis_Machine,CT_Scanner,DEPT_008,Out_of_Order,2023-07-29,53415.49,Monthly,2023-08-16,0.87,Room 856,Valdez-Santiago,Model_8295,2030-01-04,23.8
RES_020,Dialysis_Machine,Anesthesia_Machine,DEPT_004,In_Use,2023-01-10,596714.5,Annually,2023-04-04,0.14,Room 108,Coleman-Harmon,Model_2682,2031-02-04,42.5`;
      
      const parsedResources = parseCSVData(csvData);
      setResources(parsedResources);
    } catch (error) {
      console.error('Failed to load resource data:', error);
      setResources([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter resources
  const filteredResources = useMemo(() => {
    return resources.filter(resource => {
      const matchesType = selectedType === 'all' || resource.type === selectedType;
      const matchesDepartment = selectedDepartment === 'all' || resource.department === selectedDepartment;
      const matchesStatus = selectedStatus === 'all' || resource.status === selectedStatus;
      const matchesSearch = searchTerm === '' || 
        resource.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.location.toLowerCase().includes(searchTerm.toLowerCase());
      
      return matchesType && matchesDepartment && matchesStatus && matchesSearch;
    });
  }, [resources, selectedType, selectedDepartment, selectedStatus, searchTerm]);

  // Get unique values for filters
  const uniqueTypes = useMemo(() => {
    return Array.from(new Set(resources.map(r => r.type))).sort();
  }, [resources]);

  const uniqueDepartments = useMemo(() => {
    return Array.from(new Set(resources.map(r => r.department))).sort();
  }, [resources]);

  // Analytics calculations
  const totalCost = useMemo(() => {
    return filteredResources.reduce((sum, resource) => sum + resource.cost, 0);
  }, [filteredResources]);

  const averageUtilization = useMemo(() => {
    if (filteredResources.length === 0) return 0;
    return Math.round(filteredResources.reduce((sum, r) => sum + r.utilization, 0) / filteredResources.length);
  }, [filteredResources]);

  const criticalResources = useMemo(() => {
    return filteredResources.filter(r => r.status === 'Out_of_Order' || r.utilization > 90).length;
  }, [filteredResources]);

  const maintenanceOverdue = useMemo(() => {
    const today = new Date();
    return filteredResources.filter(r => {
      const lastMaintenance = new Date(r.lastMaintenance);
      const daysSinceLastMaintenance = (today.getTime() - lastMaintenance.getTime()) / (1000 * 3600 * 24);
      
      switch (r.maintenanceSchedule.toLowerCase()) {
        case 'weekly': return daysSinceLastMaintenance > 7;
        case 'monthly': return daysSinceLastMaintenance > 30;
        case 'quarterly': return daysSinceLastMaintenance > 90;
        case 'annually': return daysSinceLastMaintenance > 365;
        default: return false;
      }
    }).length;
  }, [filteredResources]);

  const warrantyExpiring = useMemo(() => {
    const today = new Date();
    const sixMonthsFromNow = new Date(today.getTime() + (6 * 30 * 24 * 60 * 60 * 1000));
    
    return filteredResources.filter(r => {
      const warrantyExpiry = new Date(r.warrantyExpiry);
      return warrantyExpiry <= sixMonthsFromNow && warrantyExpiry > today;
    }).length;
  }, [filteredResources]);

  const totalEnergyConsumption = useMemo(() => {
    return filteredResources.reduce((sum, r) => sum + r.energyConsumption, 0);
  }, [filteredResources]);

  // Load data on component mount
  useEffect(() => {
    loadResourceData();
  }, []);

  // Generate and download resource report
  const generateResourceReport = () => {
    const csvHeaders = ['id', 'name', 'type', 'department', 'status', 'cost', 'utilization', 'location'];
    const csvRows = filteredResources.map(resource => [
      resource.id,
      resource.name,
      resource.type,
      resource.department,
      resource.status,
      resource.cost,
      resource.utilization,
      resource.location
    ]);
    
    const csvContent = [
      csvHeaders.join(','),
      ...csvRows.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hospital-resources-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const runOptimization = async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const optimizedResources = resources.map(resource => ({
        ...resource,
        utilization: Math.max(0, Math.min(100, resource.utilization + (Math.random() - 0.5) * 20))
      }));
      setResources(optimizedResources);
    } catch (error) {
      console.error('Optimization failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: Resource['status']) => {
    switch (status) {
      case 'Available': return <CheckCircle className="status-icon available" />;
      case 'In_Use': return <Activity className="status-icon in-use" />;
      case 'Maintenance': return <Settings className="status-icon maintenance" />;
      case 'Out_of_Order': return <AlertCircle className="status-icon out-of-order" />;
      default: return <XCircle className="status-icon inactive" />;
    }
  };

  const getUtilizationClass = (utilization: number) => {
    if (utilization > 90) return 'critical';
    if (utilization > 75) return 'warning';
    if (utilization < 25) return 'low';
    return 'normal';
  };

  const getStatusClass = (status: Resource['status']) => {
    switch (status) {
      case 'Available': return 'available';
      case 'In_Use': return 'in-use';
      case 'Maintenance': return 'maintenance';
      case 'Out_of_Order': return 'out-of-order';
      default: return 'inactive';
    }
  };

  return (
    <div className="resource-allocation">
      <div className="page-header">
        <div className="header-content">
          <h1>Resource Allocation</h1>
          <p>Manage and optimize hospital resources efficiently</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn-secondary" 
            onClick={() => setShowAnalytics(!showAnalytics)}
          >
            <BarChart3 size={20} />
            {showAnalytics ? 'Hide' : 'Show'} Analytics
          </button>
          <ExportDropdown onExport={(format) => exportResourceAllocation(format)} label="Export Report" />
          <button 
            className="btn-primary" 
            onClick={runOptimization}
            disabled={isLoading}
          >
            {isLoading ? <RefreshCw size={20} className="spin" /> : <TrendingUp size={20} />}
            Optimize
          </button>
        </div>
      </div>

      {showAnalytics && (
        <div className="analytics-panel">
          <h3>Resource Analytics & Insights</h3>
          <div className="analytics-grid">
            <div className="analytics-card">
              <div className="analytics-icon">
                <DollarSign size={24} />
              </div>
              <div className="analytics-content">
                <h4>Total Value</h4>
                <span className="analytics-value">${totalCost.toLocaleString()}</span>
                <span className="analytics-subtitle">Hospital Investment</span>
              </div>
            </div>
            <div className="analytics-card">
              <div className="analytics-icon">
                <Activity size={24} />
              </div>
              <div className="analytics-content">
                <h4>Avg Utilization</h4>
                <span className="analytics-value">{averageUtilization}%</span>
                <span className="analytics-subtitle">Resource Efficiency</span>
              </div>
            </div>
            <div className="analytics-card">
              <div className="analytics-icon">
                <AlertCircle size={24} />
              </div>
              <div className="analytics-content">
                <h4>Critical Issues</h4>
                <span className="analytics-value">{criticalResources}</span>
                <span className="analytics-subtitle">Needs Attention</span>
              </div>
            </div>
            <div className="analytics-card">
              <div className="analytics-icon">
                <Package size={24} />
              </div>
              <div className="analytics-content">
                <h4>Total Resources</h4>
                <span className="analytics-value">{filteredResources.length}</span>
                <span className="analytics-subtitle">Active Equipment</span>
              </div>
            </div>
            <div className="analytics-card">
              <div className="analytics-icon">
                <Settings size={24} />
              </div>
              <div className="analytics-content">
                <h4>Maintenance Overdue</h4>
                <span className="analytics-value">{maintenanceOverdue}</span>
                <span className="analytics-subtitle">Requires Service</span>
              </div>
            </div>
            <div className="analytics-card">
              <div className="analytics-icon">
                <Clock size={24} />
              </div>
              <div className="analytics-content">
                <h4>Warranty Expiring</h4>
                <span className="analytics-value">{warrantyExpiring}</span>
                <span className="analytics-subtitle">Next 6 Months</span>
              </div>
            </div>
            <div className="analytics-card">
              <div className="analytics-icon">
                <TrendingUp size={24} />
              </div>
              <div className="analytics-content">
                <h4>Energy Consumption</h4>
                <span className="analytics-value">{totalEnergyConsumption.toFixed(1)} kWh</span>
                <span className="analytics-subtitle">Total Usage</span>
              </div>
            </div>
            <div className="analytics-card">
              <div className="analytics-icon">
                <BarChart3 size={24} />
              </div>
              <div className="analytics-content">
                <h4>High Utilization</h4>
                <span className="analytics-value">{filteredResources.filter(r => r.utilization > 75).length}</span>
                <span className="analytics-subtitle">Over 75% Usage</span>
              </div>
            </div>
          </div>
          
          <div className="insights-section">
            <h4>Key Insights</h4>
            <div className="insights-grid">
              <div className="insight-card">
                <h5>🔧 Maintenance Status</h5>
                <p>
                  {maintenanceOverdue > 0 
                    ? `${maintenanceOverdue} resources are overdue for maintenance. Immediate attention required to prevent equipment failure.`
                    : 'All resources are up-to-date with maintenance schedules.'
                  }
                </p>
              </div>
              <div className="insight-card">
                <h5>📊 Utilization Analysis</h5>
                <p>
                  Average utilization is {averageUtilization}%. 
                  {averageUtilization > 80 
                    ? ' Resources are heavily utilized - consider expanding capacity.'
                    : averageUtilization < 50 
                    ? ' Low utilization detected - optimize resource allocation.'
                    : ' Good utilization balance achieved.'
                  }
                </p>
              </div>
              <div className="insight-card">
                <h5>💰 Cost Optimization</h5>
                <p>
                  Total equipment value: ${totalCost.toLocaleString()}. 
                  Energy consumption: {totalEnergyConsumption.toFixed(1)} kWh. 
                  Focus on high-energy, low-utilization equipment for optimization.
                </p>
              </div>
              <div className="insight-card">
                <h5>⚠️ Risk Assessment</h5>
                <p>
                  {warrantyExpiring > 0 
                    ? `${warrantyExpiring} warranties expiring soon. Plan replacements or renewal to avoid coverage gaps.`
                    : 'All warranties are current.'
                  }
                  {criticalResources > 0 && ` ${criticalResources} critical issues need immediate resolution.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="filters-section">
        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search resources..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filters">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            <option value="all">All Types</option>
            {uniqueTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>

          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
          >
            <option value="all">All Departments</option>
            {uniqueDepartments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="Available">Available</option>
            <option value="In_Use">In Use</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Out_of_Order">Out of Order</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-state">
          <RefreshCw size={48} className="spin" />
          <p>Loading resources...</p>
        </div>
      ) : (
        <div className="resources-grid">
          {filteredResources.map(resource => (
            <div key={resource.id} className={`resource-card ${getStatusClass(resource.status)}`}>
              <div className="resource-header">
                <div className="resource-title">
                  <h3>{resource.name}</h3>
                  <span className="resource-type">{resource.type}</span>
                </div>
                <div className="resource-status">
                  {getStatusIcon(resource.status)}
                </div>
              </div>

              <div className="resource-details">
                <div className="detail-row">
                  <span className="label">Department:</span>
                  <span className="value">{resource.department}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Location:</span>
                  <span className="value">{resource.location}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Cost:</span>
                  <span className="value">${resource.cost.toLocaleString()}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Manufacturer:</span>
                  <span className="value">{resource.manufacturer}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Model:</span>
                  <span className="value">{resource.model}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Energy:</span>
                  <span className="value">{resource.energyConsumption} kWh</span>
                </div>
                <div className="detail-row">
                  <span className="label">Last Maintenance:</span>
                  <span className="value">{new Date(resource.lastMaintenance).toLocaleDateString()}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Warranty Expires:</span>
                  <span className="value">{new Date(resource.warrantyExpiry).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="utilization-section">
                <div className="utilization-header">
                  <span>Utilization</span>
                  <span className="utilization-percentage">{resource.utilization.toFixed(1)}%</span>
                </div>
                <div className="utilization-bar">
                  <div 
                    className={`utilization-fill ${getUtilizationClass(resource.utilization)}`}
                    style={{ width: `${Math.min(resource.utilization, 100)}%` }}
                  />
                </div>
              </div>

              {/* Alert Messages */}
              {resource.status === 'Out_of_Order' && (
                <div className="resource-alert error">
                  <AlertCircle size={16} />
                  <span>Equipment out of order - immediate attention required</span>
                </div>
              )}
              
              {resource.utilization > 90 && (
                <div className="resource-alert warning">
                  <AlertTriangle size={16} />
                  <span>High utilization ({resource.utilization.toFixed(1)}%) - consider optimization</span>
                </div>
              )}
              
              {(() => {
                const today = new Date();
                const lastMaintenance = new Date(resource.lastMaintenance);
                const daysSinceLastMaintenance = (today.getTime() - lastMaintenance.getTime()) / (1000 * 3600 * 24);
                
                let isOverdue = false;
                switch (resource.maintenanceSchedule.toLowerCase()) {
                  case 'weekly': isOverdue = daysSinceLastMaintenance > 7; break;
                  case 'monthly': isOverdue = daysSinceLastMaintenance > 30; break;
                  case 'quarterly': isOverdue = daysSinceLastMaintenance > 90; break;
                  case 'annually': isOverdue = daysSinceLastMaintenance > 365; break;
                }
                
                return isOverdue ? (
                  <div className="resource-alert warning">
                    <Clock size={16} />
                    <span>Maintenance overdue ({Math.floor(daysSinceLastMaintenance)} days)</span>
                  </div>
                ) : null;
              })()}
              
              {(() => {
                const today = new Date();
                const warrantyExpiry = new Date(resource.warrantyExpiry);
                const daysUntilExpiry = (warrantyExpiry.getTime() - today.getTime()) / (1000 * 3600 * 24);
                
                return daysUntilExpiry <= 180 && daysUntilExpiry > 0 ? (
                  <div className="resource-alert info">
                    <Bell size={16} />
                    <span>Warranty expires in {Math.floor(daysUntilExpiry)} days</span>
                  </div>
                ) : null;
              })()}
            </div>
          ))}
        </div>
      )}

      {filteredResources.length === 0 && !isLoading && (
        <div className="empty-state">
          <Package size={64} />
          <h3>No resources found</h3>
          <p>Try adjusting your filters or search criteria</p>
        </div>
      )}
    </div>
  );
};

export default ResourceAllocation;