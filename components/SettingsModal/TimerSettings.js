import React from 'react';

const TimerSettings = ({ settings, onSettingChange }) => {
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const timePresets = [
    { name: 'Classic', work: 1500, short: 300, long: 900 },
    { name: 'Short', work: 900, short: 180, long: 600 },
    { name: 'Long', work: 2700, short: 600, long: 1200 },
    { name: 'Extended', work: 3600, short: 900, long: 1800 }
  ];

  const applyPreset = (preset) => {
    onSettingChange('workTime', preset.work);
    onSettingChange('shortBreakTime', preset.short);
    onSettingChange('longBreakTime', preset.long);
  };

  return (
    <div className="timer-settings">
      {/* Preset Buttons */}
      <div className="setting-group">
        <h3 className="setting-group-title">🎯 Quick Presets</h3>
        <div className="preset-buttons">
          {timePresets.map((preset) => (
            <button
              key={preset.name}
              className="preset-btn"
              onClick={() => applyPreset(preset)}
            >
              <div className="preset-name">{preset.name}</div>
              <div className="preset-times">
                {Math.floor(preset.work / 60)}m • {Math.floor(preset.short / 60)}m • {Math.floor(preset.long / 60)}m
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Timer Durations */}
      <div className="setting-group">
        <h3 className="setting-group-title">⏰ Timer Durations</h3>
        
        {/* Work Time */}
        <div className="setting-item">
          <label className="setting-label">
            <span className="setting-icon">🍅</span>
            Work Session
            <span className="setting-value">{formatTime(settings.workTime)}</span>
          </label>
          <div className="range-container">
            <input
              type="range"
              min="300"
              max="3600"
              step="60"
              value={settings.workTime}
              onChange={(e) => onSettingChange('workTime', parseInt(e.target.value))}
              className="setting-range"
            />
            <div className="range-labels">
              <span>5m</span>
              <span>60m</span>
            </div>
          </div>
        </div>

        {/* Short Break */}
        <div className="setting-item">
          <label className="setting-label">
            <span className="setting-icon">☕</span>
            Short Break
            <span className="setting-value">{formatTime(settings.shortBreakTime)}</span>
          </label>
          <div className="range-container">
            <input
              type="range"
              min="60"
              max="900"
              step="30"
              value={settings.shortBreakTime}
              onChange={(e) => onSettingChange('shortBreakTime', parseInt(e.target.value))}
              className="setting-range"
            />
            <div className="range-labels">
              <span>1m</span>
              <span>15m</span>
            </div>
          </div>
        </div>

        {/* Long Break */}
        <div className="setting-item">
          <label className="setting-label">
            <span className="setting-icon">🏖️</span>
            Long Break
            <span className="setting-value">{formatTime(settings.longBreakTime)}</span>
          </label>
          <div className="range-container">
            <input
              type="range"
              min="600"
              max="2400"
              step="60"
              value={settings.longBreakTime}
              onChange={(e) => onSettingChange('longBreakTime', parseInt(e.target.value))}
              className="setting-range"
            />
            <div className="range-labels">
              <span>10m</span>
              <span>40m</span>
            </div>
          </div>
        </div>
      </div>

      {/* Session Cycle */}
      <div className="setting-group">
        <h3 className="setting-group-title">🔄 Session Cycle</h3>
        <div className="setting-item">
          <label className="setting-label">
            <span className="setting-icon">🎯</span>
            Sessions before long break
          </label>
          <div className="cycle-options">
            {[3, 4].map((cycle) => (
              <button
                key={cycle}
                className={`cycle-btn ${settings.sessionCycle === cycle ? 'active' : ''}`}
                onClick={() => onSettingChange('sessionCycle', cycle)}
              >
                {cycle} Sessions
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Auto-start Options */}
      <div className="setting-group">
        <h3 className="setting-group-title">🚀 Auto-start</h3>
        <div className="setting-item">
          <label className="setting-toggle">
            <input
              type="checkbox"
              checked={settings.autoStartBreaks}
              onChange={(e) => onSettingChange('autoStartBreaks', e.target.checked)}
              className="toggle-input"
            />
            <span className="toggle-slider"></span>
            <span className="toggle-label">Auto-start breaks</span>
          </label>
        </div>
        <div className="setting-item">
          <label className="setting-toggle">
            <input
              type="checkbox"
              checked={settings.autoStartPomodoros}
              onChange={(e) => onSettingChange('autoStartPomodoros', e.target.checked)}
              className="toggle-input"
            />
            <span className="toggle-slider"></span>
            <span className="toggle-label">Auto-start work sessions</span>
          </label>
        </div>
      </div>

      {/* Notifications */}
      <div className="setting-group">
        <h3 className="setting-group-title">🔔 Notifications</h3>
        <div className="setting-item">
          <label className="setting-toggle">
            <input
              type="checkbox"
              checked={settings.soundNotifications}
              onChange={(e) => onSettingChange('soundNotifications', e.target.checked)}
              className="toggle-input"
            />
            <span className="toggle-slider"></span>
            <span className="toggle-label">Sound notifications</span>
          </label>
        </div>
        <div className="setting-item">
          <label className="setting-toggle">
            <input
              type="checkbox"
              checked={settings.desktopNotifications}
              onChange={(e) => onSettingChange('desktopNotifications', e.target.checked)}
              className="toggle-input"
            />
            <span className="toggle-slider"></span>
            <span className="toggle-label">Desktop notifications</span>
          </label>
        </div>
      </div>
    </div>
  );
};

export default TimerSettings;
