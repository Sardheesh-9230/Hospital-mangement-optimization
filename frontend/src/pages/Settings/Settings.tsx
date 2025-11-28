import React, { useState, useEffect, useCallback } from 'react';
import { 
  Settings as SettingsIcon,
  Bell,
  Shield,
  Database,
  Palette,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import './Settings.css';

interface SettingsSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  settings: Setting[];
}

interface Setting {
  id: string;
  label: string;
  type: 'toggle' | 'select' | 'input' | 'number' | 'color';
  value: any;
  options?: { value: string; label: string }[];
  description?: string;
}

const Settings: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>('general');
  const [settings, setSettings] = useState<SettingsSection[]>([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/settings');
      if (response.ok) {
        const data = await response.json();
        setSettings(data.sections || generateDefaultSettings());
      } else {
        setSettings(generateDefaultSettings());
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
      setSettings(generateDefaultSettings());
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const generateDefaultSettings = (): SettingsSection[] => [
    {
      id: 'general',
      title: 'General',
      icon: <SettingsIcon size={20} />,
      settings: [
        {
          id: 'hospital-name',
          label: 'Hospital Name',
          type: 'input',
          value: 'Central Medical Center',
          description: 'Official name of the hospital'
        },
        {
          id: 'timezone',
          label: 'Timezone',
          type: 'select',
          value: 'America/New_York',
          options: [
            { value: 'America/New_York', label: 'Eastern Time' },
            { value: 'America/Chicago', label: 'Central Time' },
            { value: 'America/Denver', label: 'Mountain Time' },
            { value: 'America/Los_Angeles', label: 'Pacific Time' }
          ],
          description: 'System timezone for appointments and scheduling'
        },
        {
          id: 'language',
          label: 'Language',
          type: 'select',
          value: 'en',
          options: [
            { value: 'en', label: 'English' },
            { value: 'es', label: 'Spanish' },
            { value: 'fr', label: 'French' },
            { value: 'de', label: 'German' }
          ]
        }
      ]
    },
    {
      id: 'appearance',
      title: 'Appearance',
      icon: <Palette size={20} />,
      settings: [
        {
          id: 'theme',
          label: 'Theme',
          type: 'select',
          value: 'system',
          options: [
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
            { value: 'system', label: 'System Default' }
          ],
          description: 'Choose the visual theme for the interface'
        },
        {
          id: 'primary-color',
          label: 'Primary Color',
          type: 'color',
          value: '#007bff',
          description: 'Main accent color for the interface'
        },
        {
          id: 'compact-mode',
          label: 'Compact Mode',
          type: 'toggle',
          value: false,
          description: 'Reduce spacing and show more information on screen'
        }
      ]
    },
    {
      id: 'notifications',
      title: 'Notifications',
      icon: <Bell size={20} />,
      settings: [
        {
          id: 'email-notifications',
          label: 'Email Notifications',
          type: 'toggle',
          value: true,
          description: 'Receive important updates via email'
        },
        {
          id: 'push-notifications',
          label: 'Push Notifications',
          type: 'toggle',
          value: true,
          description: 'Browser push notifications for urgent alerts'
        },
        {
          id: 'notification-frequency',
          label: 'Notification Frequency',
          type: 'select',
          value: 'immediate',
          options: [
            { value: 'immediate', label: 'Immediate' },
            { value: 'hourly', label: 'Hourly Digest' },
            { value: 'daily', label: 'Daily Summary' }
          ]
        }
      ]
    },
    {
      id: 'security',
      title: 'Security',
      icon: <Shield size={20} />,
      settings: [
        {
          id: 'two-factor-auth',
          label: 'Two-Factor Authentication',
          type: 'toggle',
          value: false,
          description: 'Add an extra layer of security to your account'
        },
        {
          id: 'session-timeout',
          label: 'Session Timeout (minutes)',
          type: 'number',
          value: 60,
          description: 'Automatically log out after inactivity'
        },
        {
          id: 'password-policy',
          label: 'Strong Password Policy',
          type: 'toggle',
          value: true,
          description: 'Enforce complex password requirements'
        }
      ]
    },
    {
      id: 'system',
      title: 'System',
      icon: <Database size={20} />,
      settings: [
        {
          id: 'auto-backup',
          label: 'Auto Backup',
          type: 'toggle',
          value: true,
          description: 'Automatically backup system data daily'
        },
        {
          id: 'data-retention',
          label: 'Data Retention (days)',
          type: 'number',
          value: 365,
          description: 'How long to keep historical data'
        },
        {
          id: 'debug-mode',
          label: 'Debug Mode',
          type: 'toggle',
          value: false,
          description: 'Enable detailed logging for troubleshooting'
        }
      ]
    }
  ];

  const updateSetting = (sectionId: string, settingId: string, newValue: any) => {
    setSettings(prevSettings => 
      prevSettings.map(section => 
        section.id === sectionId 
          ? {
              ...section,
              settings: section.settings.map(setting => 
                setting.id === settingId 
                  ? { ...setting, value: newValue }
                  : setting
              )
            }
          : section
      )
    );
    setHasUnsavedChanges(true);
  };

  const saveSettings = async () => {
    setSaveStatus('saving');
    setIsLoading(true);
    
    try {
      const response = await fetch('http://localhost:5000/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ sections: settings })
      });

      if (response.ok) {
        setSaveStatus('success');
        setHasUnsavedChanges(false);
        setTimeout(() => setSaveStatus('idle'), 3000);
      } else {
        setSaveStatus('error');
        setTimeout(() => setSaveStatus('idle'), 3000);
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const resetSettings = () => {
    setShowResetConfirm(true);
  };

  const confirmReset = () => {
    setSettings(generateDefaultSettings());
    setHasUnsavedChanges(true);
    setShowResetConfirm(false);
  };

  const renderSettingInput = (sectionId: string, setting: Setting) => {
    switch (setting.type) {
      case 'toggle':
        return (
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={setting.value}
              onChange={(e) => updateSetting(sectionId, setting.id, e.target.checked)}
            />
            <span className="toggle-slider"></span>
          </label>
        );
      
      case 'select':
        return (
          <select
            value={setting.value}
            onChange={(e) => updateSetting(sectionId, setting.id, e.target.value)}
            className="setting-select"
          >
            {setting.options?.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );
      
      case 'input':
        return (
          <input
            type="text"
            value={setting.value}
            onChange={(e) => updateSetting(sectionId, setting.id, e.target.value)}
            className="setting-input"
          />
        );
      
      case 'number':
        return (
          <input
            type="number"
            value={setting.value}
            onChange={(e) => updateSetting(sectionId, setting.id, parseInt(e.target.value))}
            className="setting-input"
            min="0"
          />
        );
      
      case 'color':
        return (
          <input
            type="color"
            value={setting.value}
            onChange={(e) => updateSetting(sectionId, setting.id, e.target.value)}
            className="setting-color"
          />
        );
      
      default:
        return null;
    }
  };

  const activeSettings = settings.find(section => section.id === activeSection);

  return (
    <div className="settings">
      <div className="settings__header">
        <div className="settings__title">
          <h1>Settings</h1>
          <p>Configure system preferences and hospital parameters</p>
        </div>
        <div className="settings__actions">
          {hasUnsavedChanges && (
            <div className="unsaved-indicator">
              <AlertCircle size={16} />
              Unsaved changes
            </div>
          )}
          <button className="reset-btn" onClick={resetSettings}>
            <RefreshCw size={16} />
            Reset
          </button>
          <button 
            className={`save-btn ${saveStatus}`}
            onClick={saveSettings}
            disabled={!hasUnsavedChanges || isLoading}
          >
            {saveStatus === 'saving' ? (
              <RefreshCw size={16} className="spinning" />
            ) : saveStatus === 'success' ? (
              <CheckCircle size={16} />
            ) : (
              <Save size={16} />
            )}
            {saveStatus === 'saving' ? 'Saving...' : 
             saveStatus === 'success' ? 'Saved!' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div className="settings__content">
        <div className="settings__sidebar">
          {settings.map(section => (
            <button
              key={section.id}
              className={`sidebar-item ${activeSection === section.id ? 'active' : ''}`}
              onClick={() => setActiveSection(section.id)}
            >
              {section.icon}
              <span>{section.title}</span>
            </button>
          ))}
        </div>

        <div className="settings__panel">
          {activeSettings && (
            <>
              <div className="panel-header">
                <h2>{activeSettings.title}</h2>
              </div>
              <div className="settings-list">
                {activeSettings.settings.map(setting => (
                  <div key={setting.id} className="setting-item">
                    <div className="setting-info">
                      <label className="setting-label">{setting.label}</label>
                      {setting.description && (
                        <p className="setting-description">{setting.description}</p>
                      )}
                    </div>
                    <div className="setting-control">
                      {renderSettingInput(activeSettings.id, setting)}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {showResetConfirm && (
        <div className="confirmation-overlay">
          <div className="confirmation-dialog">
            <h3>Reset Settings</h3>
            <p>Are you sure you want to reset all settings to default values? This action cannot be undone.</p>
            <div className="confirmation-actions">
              <button 
                className="cancel-btn" 
                onClick={() => setShowResetConfirm(false)}
              >
                Cancel
              </button>
              <button 
                className="confirm-btn" 
                onClick={confirmReset}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;