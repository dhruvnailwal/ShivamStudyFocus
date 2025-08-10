import React from 'react';

const ThemeSettings = ({ currentTheme, onThemeChange }) => {
  const themes = [
    {
      id: 'light',
      name: 'Light Mode',
      description: 'Clean and bright interface',
      preview: '#ffffff',
      accent: '#4f46e5'
    },
    {
      id: 'dark',
      name: 'Dark Mode',
      description: 'Easy on the eyes',
      preview: '#1f2937',
      accent: '#60a5fa'
    },
    {
      id: 'ocean',
      name: 'Ocean',
      description: 'Calming blue tones',
      preview: '#0ea5e9',
      accent: '#0284c7'
    },
    {
      id: 'forest',
      name: 'Forest',
      description: 'Natural green theme',
      preview: '#059669',
      accent: '#047857'
    }
  ];

  const handleThemeChange = (themeId) => {
    onThemeChange(themeId);
    // ADDED: Immediate visual feedback
    document.documentElement.setAttribute('data-theme', themeId);
  };

  return (
    <div className="theme-settings">
      <div className="setting-group">
        <h3 className="setting-group-title">🎨 Theme Selection</h3>
        <div className="theme-grid">
          {themes.map((theme) => (
            <button
              key={theme.id}
              className={`theme-option ${currentTheme === theme.id ? 'active' : ''}`}
              onClick={() => handleThemeChange(theme.id)}
            >
              <div 
                className="theme-preview"
                style={{
                  background: `linear-gradient(135deg, ${theme.preview}, ${theme.accent})`
                }}
              >
                {currentTheme === theme.id && (
                  <div className="theme-check">✓</div>
                )}
              </div>
              <div className="theme-info">
                <div className="theme-name">{theme.name}</div>
                <div className="theme-description">{theme.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Preview Section */}
      <div className="setting-group">
        <h3 className="setting-group-title">👁️ Current Theme Preview</h3>
        <div className="theme-preview-container">
          <div className="preview-card theme-surface">
            <h4 className="theme-text">DSMP 2.0 Study Tracker</h4>
            <p className="theme-text-secondary">Theme: {themes.find(t => t.id === currentTheme)?.name}</p>
            <div className="preview-elements">
              <div className="preview-button" style={{ background: 'var(--theme-accent)', color: 'white' }}>
                Button
              </div>
              <div className="preview-text theme-text">Sample text</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeSettings;
