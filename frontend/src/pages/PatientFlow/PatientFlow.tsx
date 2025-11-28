import React, { useState, useEffect, useCallback } from 'react';
import { 
  Users, 
  Clock, 
  ArrowRight, 
  MapPin, 
  CheckCircle,
  Activity,
  UserCheck,
  Stethoscope
} from 'lucide-react';
import './PatientFlow.css';

interface Patient {
  id: string;
  name: string;
  age: number;
  condition: string;
  currentLocation: string;
  nextLocation: string;
  status: 'admitted' | 'in-treatment' | 'waiting' | 'discharged';
  waitTime: number;
  priority: 'low' | 'medium' | 'high' | 'emergency';
  admissionTime: string;
  estimatedDischarge: string;
}

interface FlowStage {
  id: string;
  name: string;
  capacity: number;
  currentOccupancy: number;
  averageWaitTime: number;
  patients: Patient[];
}

const PatientFlow: React.FC = () => {
  const [flowStages, setFlowStages] = useState<FlowStage[]>([]);
  const [selectedStage, setSelectedStage] = useState<string>('admission');
  const [isLoading, setIsLoading] = useState(false);

  const loadPatientFlowData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/patient-flow');
      if (response.ok) {
        const data = await response.json();
        setFlowStages(data.stages || generateSampleFlowData());
      } else {
        setFlowStages(generateSampleFlowData());
      }
    } catch (error) {
      console.error('Failed to load patient flow:', error);
      setFlowStages(generateSampleFlowData());
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPatientFlowData();
  }, [loadPatientFlowData]);



  const generateSampleFlowData = (): FlowStage[] => [
    {
      id: 'admission',
      name: 'Admission',
      capacity: 10,
      currentOccupancy: 7,
      averageWaitTime: 15,
      patients: [
        {
          id: 'P001',
          name: 'John Smith',
          age: 45,
          condition: 'Chest Pain',
          currentLocation: 'Admission Desk',
          nextLocation: 'Triage',
          status: 'waiting',
          waitTime: 12,
          priority: 'high',
          admissionTime: '2025-11-28T09:30:00',
          estimatedDischarge: '2025-11-28T18:00:00'
        }
      ]
    },
    {
      id: 'triage',
      name: 'Triage',
      capacity: 8,
      currentOccupancy: 5,
      averageWaitTime: 25,
      patients: [
        {
          id: 'P002',
          name: 'Mary Johnson',
          age: 32,
          condition: 'Fever',
          currentLocation: 'Triage Room 1',
          nextLocation: 'Emergency',
          status: 'in-treatment',
          waitTime: 8,
          priority: 'medium',
          admissionTime: '2025-11-28T10:15:00',
          estimatedDischarge: '2025-11-28T16:30:00'
        }
      ]
    },
    {
      id: 'emergency',
      name: 'Emergency',
      capacity: 12,
      currentOccupancy: 9,
      averageWaitTime: 45,
      patients: [
        {
          id: 'P003',
          name: 'Robert Davis',
          age: 67,
          condition: 'Heart Attack',
          currentLocation: 'Emergency Room 3',
          nextLocation: 'ICU',
          status: 'in-treatment',
          waitTime: 0,
          priority: 'emergency',
          admissionTime: '2025-11-28T08:45:00',
          estimatedDischarge: '2025-11-30T12:00:00'
        }
      ]
    },
    {
      id: 'discharge',
      name: 'Discharge',
      capacity: 6,
      currentOccupancy: 3,
      averageWaitTime: 30,
      patients: [
        {
          id: 'P004',
          name: 'Lisa Wilson',
          age: 28,
          condition: 'Minor Surgery',
          currentLocation: 'Discharge Lounge',
          nextLocation: 'Home',
          status: 'discharged',
          waitTime: 15,
          priority: 'low',
          admissionTime: '2025-11-27T14:20:00',
          estimatedDischarge: '2025-11-28T11:00:00'
        }
      ]
    }
  ];

  const getStageIcon = (stageId: string) => {
    switch (stageId) {
      case 'admission': return <UserCheck size={24} />;
      case 'triage': return <Stethoscope size={24} />;
      case 'emergency': return <Activity size={24} />;
      case 'discharge': return <CheckCircle size={24} />;
      default: return <Users size={24} />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'emergency': return '#dc3545';
      case 'high': return '#fd7e14';
      case 'medium': return '#ffc107';
      case 'low': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in-treatment': return '#007bff';
      case 'waiting': return '#ffc107';
      case 'discharged': return '#28a745';
      case 'admitted': return '#6c757d';
      default: return '#6c757d';
    }
  };

  const totalPatients = flowStages.reduce((sum, stage) => sum + stage.currentOccupancy, 0);
  const averageWaitTime = Math.round(flowStages.reduce((sum, stage) => sum + stage.averageWaitTime, 0) / flowStages.length);

  return (
    <div className="patient-flow">
      <div className="patient-flow__header">
        <div className="patient-flow__title">
          <h1>Patient Flow Management</h1>
          <p>Track and optimize patient journey through the hospital</p>
        </div>
        <div className="patient-flow__metrics">
          <div className="metric-card">
            <Users size={20} />
            <div>
              <span className="metric-value">{totalPatients}</span>
              <span className="metric-label">Active Patients</span>
            </div>
          </div>
          <div className="metric-card">
            <Clock size={20} />
            <div>
              <span className="metric-value">{averageWaitTime}m</span>
              <span className="metric-label">Avg Wait Time</span>
            </div>
          </div>
        </div>
      </div>

      <div className="patient-flow__stages">
        {flowStages.map((stage, index) => (
          <React.Fragment key={stage.id}>
            <div 
              className={`flow-stage ${selectedStage === stage.id ? 'active' : ''}`}
              onClick={() => setSelectedStage(stage.id)}
            >
              <div className="flow-stage__header">
                <div className="flow-stage__icon">
                  {getStageIcon(stage.id)}
                </div>
                <h3>{stage.name}</h3>
                <div className="flow-stage__occupancy">
                  {stage.currentOccupancy}/{stage.capacity}
                </div>
              </div>
              <div className="flow-stage__stats">
                <div className="stat">
                  <span className="label">Wait Time</span>
                  <span className="value">{stage.averageWaitTime}m</span>
                </div>
                <div className="stat">
                  <span className="label">Utilization</span>
                  <span className="value">{Math.round((stage.currentOccupancy / stage.capacity) * 100)}%</span>
                </div>
              </div>
              <div className="flow-stage__progress">
                <div 
                  className="progress-bar"
                  style={{
                    width: `${(stage.currentOccupancy / stage.capacity) * 100}%`,
                    backgroundColor: stage.currentOccupancy / stage.capacity > 0.8 ? '#dc3545' : '#007bff'
                  }}
                />
              </div>
            </div>
            {index < flowStages.length - 1 && (
              <ArrowRight className="flow-arrow" size={20} />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="patient-flow__details">
        <h2>Stage Details: {flowStages.find(s => s.id === selectedStage)?.name}</h2>
        <div className="patients-list">
          {flowStages.find(s => s.id === selectedStage)?.patients.map(patient => (
            <div key={patient.id} className="patient-card">
              <div className="patient-card__header">
                <div className="patient-info">
                  <h4>{patient.name}</h4>
                  <span className="age">Age: {patient.age}</span>
                </div>
                <div 
                  className="priority-badge"
                  style={{ backgroundColor: getPriorityColor(patient.priority) }}
                >
                  {patient.priority}
                </div>
              </div>
              <div className="patient-card__details">
                <div className="detail-item">
                  <MapPin size={16} />
                  <span>{patient.currentLocation} → {patient.nextLocation}</span>
                </div>
                <div className="detail-item">
                  <Activity size={16} />
                  <span>{patient.condition}</span>
                </div>
                <div className="detail-item">
                  <Clock size={16} />
                  <span>Wait: {patient.waitTime}m</span>
                </div>
              </div>
              <div 
                className="patient-status"
                style={{ color: getStatusColor(patient.status) }}
              >
                {patient.status.replace('-', ' ').toUpperCase()}
              </div>
            </div>
          )) || <p>No patients in this stage</p>}
        </div>
      </div>
    </div>
  );
};

export default PatientFlow;