import React, { createContext, useContext, useState, useEffect } from 'react';

export const lightColors = {
  primary: '#007BFF',
  secondary: '#0056b3',
  background: '#F8F9FA',
  card: '#FFFFFF',
  text: '#343A40',
  textSecondary: '#6c757d',
  success: '#28A745',
  warning: '#FFC107',
  danger: '#DC3545',
  border: '#DEE2E6',
  error: '#DC3545',
};

export const darkColors = {
  primary: '#3B82F6',
  secondary: '#1D4ED8',
  background: '#0F172A',
  card: '#1E293B',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
  border: '#334155',
  error: '#EF4444',
};

// Mutable global theme object for legacy/static references
export const COLORS = { ...lightColors };

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  round: 9999,
};

export const SHADOWS = {
  light: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  medium: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 4,
  }
};

const ThemeContext = createContext({
  isDarkMode: false,
  colors: lightColors,
  toggleTheme: () => {},
});

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  const activeColors = isDarkMode ? darkColors : lightColors;

  // Mutate COLORS in-place so all static module imports receive the active palette
  Object.assign(COLORS, activeColors);

  return (
    <ThemeContext.Provider value={{ isDarkMode, colors: activeColors, toggleTheme, setIsDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
