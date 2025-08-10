import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

const themes = {
  light: {
    name: 'light',
    primary: '#4f46e5',
    background: '#ffffff',
    surface: '#f8fafc',
    text: '#1e293b',
    textSecondary: '#64748b',
    border: '#e2e8f0',
    error: '#ef4444',
    success: '#10b981',
    warning: '#f59e0b',
    info: '#3b82f6'
  },
  dark: {
    name: 'dark',
    primary: '#60a5fa',
    background: '#0f172a',
    surface: '#1e293b',
    text: '#f1f5f9',
    textSecondary: '#94a3b8',
    border: '#334155',
    error: '#f87171',
    success: '#34d399',
    warning: '#fbbf24',
    info: '#60a5fa'
  },
  ocean: {
    name: 'ocean',
    primary: '#0284c7',
    background: '#0c4a6e',
    surface: '#075985',
    text: '#f0f9ff',
    textSecondary: '#7dd3fc',
    border: '#0369a1',
    error: '#f87171',
    success: '#34d399',
    warning: '#fbbf24',
    info: '#0ea5e9'
  },
  forest: {
    name: 'forest',
    primary: '#047857',
    background: '#064e3b',
    surface: '#065f46',
    text: '#f0fdf4',
    textSecondary: '#86efac',
    border: '#059669',
    error: '#f87171',
    success: '#22c55e',
    warning: '#fbbf24',
    info: '#10b981'
  }
};

const applyTheme = (themeName) => {
  const theme = themes[themeName];
  if (!theme) return;

  const root = document.documentElement;
  
  // Apply CSS variables
  Object.entries(theme).forEach(([key, value]) => {
    if (key !== 'name') {
      root.style.setProperty(`--theme-${key}`, value);
    }
  });
  
  // Set theme class on body
  document.body.className = document.body.className.replace(/theme-\w+/g, '');
  document.body.classList.add(`theme-${themeName}`);
};

export const ThemeProvider = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });

  useEffect(() => {
    applyTheme(currentTheme);
  }, [currentTheme]);

  const changeTheme = (themeName) => {
    setCurrentTheme(themeName);
    localStorage.setItem('theme', themeName);
  };

  const value = {
    currentTheme,
    changeTheme,
    themes: Object.keys(themes),
    themeData: themes[currentTheme]
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export { themes };
