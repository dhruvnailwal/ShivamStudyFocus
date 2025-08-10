import React, { useState, useEffect, useCallback } from 'react';
import FlipClockCountdown from '@leenguyen/react-flip-clock-countdown';
import '@leenguyen/react-flip-clock-countdown/dist/index.css';
import SettingsModal from './SettingsModal';
import './FlipClockTimer.css';

const FlipClockTimer = ({
  progressData,
  updateProgress,
  showToast,
  setBadgeDialogContent,
  setShowBadgeDialog,
  QUOTES,
  isFullscreen = false,
  onExitFullscreen
}) => {
  // Load settings from localStorage or use defaults
  const loadSettings = () => {
    const saved = localStorage.getItem('pomodoroSettings');
    const defaults = {
      workTime: 1500,
      shortBreakTime: 300,
      longBreakTime: 900,
      sessionCycle: 3,
      autoStartBreaks: false,
      autoStartPomodoros: false,
      soundNotifications: true,
      desktopNotifications: true
    };
    return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
  };

  // FIXED: Use local state instead of theme context
  const [currentTheme, setCurrentTheme] = useState(localStorage.getItem('theme') || 'light');
  const [settings, setSettings] = useState(loadSettings);
  

  // Use settings for timer durations
  const defaultWork = progressData?.pomodoroSettings?.workTime || settings.workTime;
  const defaultShort = progressData?.pomodoroSettings?.shortBreakTime || settings.shortBreakTime;
  const defaultLong = progressData?.pomodoroSettings?.longBreakTime || settings.longBreakTime;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', currentTheme);
  }, [currentTheme]);

  const [timerState, setTimerState] = useState({
    isRunning: false,
    time: settings.workTime,
    originalTime: settings.workTime,
    mode: 'work',
    sessionCount: 0
  });

  const [dashboardVisible, setDashboardVisible] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  // Save settings to localStorage
  const handleSaveSettings = (newSettings) => {
    setSettings(newSettings);
    localStorage.setItem('pomodoroSettings', JSON.stringify(newSettings));
    
    // Update timer state if not running
    if (!timerState.isRunning) {
      const newTime = newSettings.workTime;
      setTimerState(prev => ({
        ...prev,
        time: newTime,
        originalTime: newTime
      }));
    }
    
    showToast('Settings saved successfully! 💾');
  };

  // FIXED: Use local state instead of context
  const handleThemeChange = (theme) => {
    setCurrentTheme(theme);
    localStorage.setItem('theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    showToast(`Theme changed to ${theme}! 🎨`);
  };

  // Tick every second while running to keep progress and ring in sync
  useEffect(() => {
    if (!timerState.isRunning) return;
    const id = setInterval(() => {
      setTimerState(prev => {
        const nextTime = Math.max(0, prev.time - 1);
        return { ...prev, time: nextTime };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerState.isRunning]);

  const getCurrentModeDuration = useCallback(() => {
    switch (timerState.mode) {
      case 'shortBreak': return settings.shortBreakTime;
      case 'longBreak': return settings.longBreakTime;
      default: return settings.workTime;
    }
  }, [timerState.mode, settings]);

  const handleTimerComplete = useCallback(() => {
    const currentMode = timerState.mode;
    const currentSessionCount = timerState.sessionCount;

    if (currentMode === 'work') {
      const newPomodoroCount = (progressData?.pomodoroCount || 0) + 1;
      const newSessionCount = currentSessionCount + 1;

      updateProgress({
        pomodoroCount: newPomodoroCount,
        pomodoroSessions: [
          ...(progressData?.pomodoroSessions || []),
          { timestamp: new Date().toISOString(), type: 'work', duration: settings.workTime }
        ]
      });

      showToast('Work session complete! 🎉');
      
      const isLongBreak = newSessionCount % settings.sessionCycle === 0;
      const nextMode = isLongBreak ? 'longBreak' : 'shortBreak';
      const nextDuration = isLongBreak ? settings.longBreakTime : settings.shortBreakTime;

      setTimerState(prev => ({
        ...prev,
        mode: nextMode,
        time: nextDuration,
        originalTime: nextDuration,
        isRunning: settings.autoStartBreaks,
        sessionCount: newSessionCount
      }));
      
      if (!settings.autoStartBreaks) {
        setDashboardVisible(true);
      }
      
      showToast(isLongBreak ? 'Time for a long break! 🏖️' : 'Time for a short break! ☕');
    } else {
      showToast('Break over! Ready to focus? 💪');
      setTimerState(prev => ({
        ...prev,
        mode: 'work',
        time: settings.workTime,
        originalTime: settings.workTime,
        isRunning: settings.autoStartPomodoros
      }));
      
      if (!settings.autoStartPomodoros) {
        setDashboardVisible(true);
      }
    }
  }, [timerState.mode, timerState.sessionCount, progressData, updateProgress, showToast, settings]);

  const handleStart = () => {
    setTimerState(prev => ({
      ...prev,
      isRunning: true,
      originalTime: prev.time === getCurrentModeDuration() ? prev.time : prev.originalTime
    }));
    setDashboardVisible(false);
    showToast('Timer started! 🚀');
  };

  const handlePause = () => {
    setTimerState(prev => ({ ...prev, isRunning: false }));
    setDashboardVisible(true);
    showToast('Timer paused');
  };

  const handleStop = () => {
    const resetTime = getCurrentModeDuration();
    setTimerState(prev => ({
      ...prev,
      isRunning: false,
      time: resetTime,
      originalTime: resetTime
    }));
    setDashboardVisible(true);
    if (onExitFullscreen) {
      onExitFullscreen();
    }
  };

  const switchMode = (mode) => {
    const durations = { 
      work: settings.workTime, 
      shortBreak: settings.shortBreakTime, 
      longBreak: settings.longBreakTime 
    };
    const newTime = durations[mode];
    setTimerState(prev => ({
      ...prev,
      mode,
      time: newTime,
      originalTime: newTime,
      isRunning: false
    }));
    setDashboardVisible(true);
    showToast(`Switched to ${mode} mode`);
  };

  const progress = timerState.originalTime > 0
    ? Math.max(0, Math.min(100, ((timerState.originalTime - timerState.time) / timerState.originalTime) * 100))
    : 0;

  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  // SIMPLIFIED: Use hardcoded gradients for now (theme system can be implemented later)
  const getModeColors = () => {
    const style = getComputedStyle(document.documentElement);
    const workGradient = style.getPropertyValue('--work-gradient').trim() || 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
    const shortBreakGradient = style.getPropertyValue('--short-break-gradient').trim() || 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
    const longBreakGradient = style.getPropertyValue('--long-break-gradient').trim() || 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)';

    switch (timerState.mode) {
      case 'work': return { 
        gradient: workGradient,
        ringColor: '#ffffff', 
        label: 'FOCUS TIME' 
      };
      case 'shortBreak': return { 
        gradient: shortBreakGradient,
        ringColor: '#ffffff', 
        label: 'SHORT BREAK' 
      };
      case 'longBreak': return { 
        gradient: longBreakGradient,
        ringColor: '#ffffff', 
        label: 'LONG BREAK' 
      };
      default: return { 
        gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
        ringColor: '#ffffff', 
        label: 'TIMER' 
      };
    }
  };

  const modeColors = getModeColors();

  return (
    <div className={`flipclock-timer-container ${isFullscreen ? 'fullscreen-mode' : ''}`} style={{ background: modeColors.gradient }}>
      <div className={`dashboard ${dashboardVisible ? 'dashboard-visible' : 'dashboard-hidden'}`}>
        <div className="settings-icon-container">
          <button 
            className="settings-icon"
            onClick={() => setShowSettings(true)}
            title="Open Settings"
          >
            ⚙️
          </button>
        </div>

        <div className="pomodoro-info">
          <div className="info-icon-container">
            <span className="info-icon">ℹ️</span>
            <div className="info-tooltip">
              <h4>How Our {settings.sessionCycle}-Session Pomodoro Works</h4>
              <p><strong>Cycle Pattern:</strong></p>
              <ul>
                <li>🍅 Work Session ({Math.floor(settings.workTime / 60)} min) → ☕ Short Break ({Math.floor(settings.shortBreakTime / 60)} min)</li>
                <li>🍅 Work Session ({Math.floor(settings.workTime / 60)} min) → ☕ Short Break ({Math.floor(settings.shortBreakTime / 60)} min)</li>
                {settings.sessionCycle === 4 && <li>🍅 Work Session ({Math.floor(settings.workTime / 60)} min) → ☕ Short Break ({Math.floor(settings.shortBreakTime / 60)} min)</li>}
                <li>🍅 Work Session ({Math.floor(settings.workTime / 60)} min) → 🏖️ Long Break ({Math.floor(settings.longBreakTime / 60)} min)</li>
                <li>🔄 Repeat cycle</li>
              </ul>
              <p><em>Stay focused during work sessions, relax during breaks!</em></p>
            </div>
          </div>
        </div>

        <div className="mode-selector">
          <button className={`mode-btn ${timerState.mode === 'work' ? 'active' : ''}`} onClick={() => switchMode('work')}>
            🍅 Pomodoro ({Math.floor(settings.workTime / 60)}:{String(settings.workTime % 60).padStart(2, '0')})
          </button>
          <button className={`mode-btn ${timerState.mode === 'shortBreak' ? 'active' : ''}`} onClick={() => switchMode('shortBreak')}>
            ☕ Short Break ({Math.floor(settings.shortBreakTime / 60)}:{String(settings.shortBreakTime % 60).padStart(2, '0')})
          </button>
          <button className={`mode-btn ${timerState.mode === 'longBreak' ? 'active' : ''}`} onClick={() => switchMode('longBreak')}>
            🏖️ Long Break ({Math.floor(settings.longBreakTime / 60)}:{String(settings.longBreakTime % 60).padStart(2, '0')})
          </button>
        </div>
        
        <div className="session-stats">
          <div className="stat-card">
            <div className="stat-number">{progressData?.pomodoroCount || 0}</div>
            <div className="stat-label">Sessions Completed</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{timerState.sessionCount}</div>
            <div className="stat-label">Current Cycle</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{progressData?.badges?.studyStreak || 0}</div>
            <div className="stat-label">Day Streak</div>
          </div>
        </div>
      </div>

      {/* Timer */}
      <div className={`timer-wrapper ${!dashboardVisible ? 'timer-center-stage' : ''}`}>
        <div className="progress-ring-container">
          <svg className="progress-ring-svg" width="280" height="280" viewBox="0 0 280 280">
            <circle cx="140" cy="140" r={radius} fill="none" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="8" />
            <circle
              cx="140"
              cy="140"
              r={radius}
              fill="none"
              stroke={modeColors.ringColor}
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="progress-circle"
              transform="rotate(-90 140 140)"
            />
          </svg>
          
          <div className="timer-display">
            {timerState.isRunning ? (
              <FlipClockCountdown
                to={new Date().getTime() + timerState.time * 1000}
                labels={['MINUTES', 'SECONDS']}
                labelStyle={{ fontSize: 14, fontWeight: 600, color: 'white', textTransform: 'uppercase' }}
                digitBlockStyle={{ width: 70, height: 100, fontSize: 56, background: 'linear-gradient(to bottom, #2a2a2a, #1a1a1a)', color: '#ffffff', borderRadius: '12px' }}
                onComplete={handleTimerComplete}
                renderMap={[false, false, true, true]}
              />
            ) : (
              <div className="static-timer-display">
                <div className="time-digits">
                  <span className="time-digit">{Math.floor(timerState.time / 60).toString().padStart(2, '0')}</span>
                  <span className="time-separator">:</span>
                  <span className="time-digit">{(timerState.time % 60).toString().padStart(2, '0')}</span>
                </div>
                <div className="time-labels">
                  <span className="time-label">MINUTES</span>
                  <span className="time-label">SECONDS</span>
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="timer-mode-label">{modeColors.label}</div>
      </div>

      {/* Controls */}
      <div className="timer-controls">
        <button className={`control-btn primary ${timerState.isRunning ? 'pause' : 'start'}`} onClick={timerState.isRunning ? handlePause : handleStart}>
          {timerState.isRunning ? '⏸ Pause' : '▶ Start'}
        </button>
        <button className="control-btn secondary" onClick={handleStop}>
          {isFullscreen ? '✕ Exit' : '⏹ Stop'}
        </button>
      </div>

      {/* Session Progress */}
      <div className="session-progress">
        <div className="progress-text">Session Progress: {Math.round(progress)}%</div>
        <div className="progress-bar">
          <div className="progress-bar-fill" style={{ width: `${progress}%`, background: '#ffffff' }}></div>
        </div>
        <div className="cycle-indicator">Session {(timerState.sessionCount % settings.sessionCycle) + 1} of {settings.sessionCycle}</div>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        currentSettings={settings}
        onSaveSettings={handleSaveSettings}
        currentTheme={currentTheme}
        onThemeChange={handleThemeChange}
      />
    </div>
  );
};

export default FlipClockTimer;
