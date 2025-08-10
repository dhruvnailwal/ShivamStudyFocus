import React, { useState, useEffect } from 'react';
import TimerSettings from './TimerSettings';
import ThemeSettings from './ThemeSettings';
import './SettingsModal.css';

const SettingsModal = ({ 
  isOpen, 
  onClose, 
  currentSettings, 
  onSaveSettings,
  currentTheme = 'light',
  onThemeChange
}) => {
  const [activeTab, setActiveTab] = useState('timer');
  const [settings, setSettings] = useState({
    workTime: 1500,
    shortBreakTime: 300,
    longBreakTime: 900,
    sessionCycle: 3,
    autoStartBreaks: false,
    autoStartPomodoros: false,
    soundNotifications: true,
    desktopNotifications: true,
    ...currentSettings
  });

  useEffect(() => {
    if (currentSettings) {
      setSettings({ ...settings, ...currentSettings });
    }
  }, [currentSettings]);

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    onSaveSettings(settings);
    onClose();
  };

  const handleReset = () => {
    const defaultSettings = {
      workTime: 1500,
      shortBreakTime: 300,
      longBreakTime: 900,
      sessionCycle: 3,
      autoStartBreaks: false,
      autoStartPomodoros: false,
      soundNotifications: true,
      desktopNotifications: true
    };
    setSettings(defaultSettings);
  };

  if (!isOpen) return null;

  return (
    <div className="settings-modal-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="settings-header">
          <h2 className="settings-title">⚙️ Settings</h2>
          <button className="settings-close-btn" onClick={onClose}>✕</button>
        </div>

        {/* Tab Navigation */}
        <div className="settings-tabs">
          <button 
            className={`tab-btn ${activeTab === 'timer' ? 'active' : ''}`}
            onClick={() => setActiveTab('timer')}
          >
            <span className="tab-icon">⏱️</span>
            Timer
          </button>
          <button 
            className={`tab-btn ${activeTab === 'theme' ? 'active' : ''}`}
            onClick={() => setActiveTab('theme')}
          >
            <span className="tab-icon">🎨</span>
            Theme
          </button>
        </div>

        {/* Tab Content */}
        <div className="settings-content">
          {activeTab === 'timer' && (
            <TimerSettings 
              settings={settings}
              onSettingChange={handleSettingChange}
            />
          )}
          {activeTab === 'theme' && (
            <ThemeSettings 
              currentTheme={currentTheme}
              onThemeChange={onThemeChange}
            />
          )}
        </div>

        {/* Footer */}
        <div className="settings-footer">
          <button className="settings-btn secondary" onClick={handleReset}>
            🔄 Reset Defaults
          </button>
          <div className="footer-actions">
            <button className="settings-btn tertiary" onClick={onClose}>
              Cancel
            </button>
            <button className="settings-btn primary" onClick={handleSave}>
              💾 Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
