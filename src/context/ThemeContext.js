import React, { createContext, useState, useContext, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightColors, darkColors } from '../theme/color';
import { createGlobalStyles } from '../theme/globalstyle'; 

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [isDark, setIsDark] = useState(systemColorScheme === 'dark');

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    const saved = await AsyncStorage.getItem('theme');
    if (saved) {
      setIsDark(saved === 'dark');
    }
  };

  const toggleTheme = async () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    await AsyncStorage.setItem('theme', newTheme ? 'dark' : 'light');
  };

  const colors = isDark ? darkColors : lightColors;
  const styles = createGlobalStyles(colors);

  const theme = {
    isDark,
    colors,
    styles,
    toggleTheme,
  };

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);

// const lightColors = {
//   background: '#FFFFFF',
//   backgroundSecondary: '#F3F4F6',
//   text: '#1F2937',
//   textSecondary: '#6B7280',
//   primary: '#6366F1',
//   primaryLight: '#EEF2FF',
//   success: '#10B981',
//   error: '#EF4444',
//   border: '#E5E7EB',
//   card: '#FFFFFF',
//   shadow: '#000000',
// };

// const darkColors = {
//   background: '#111827',
//   backgroundSecondary: '#1F2937',
//   text: '#F9FAFB',
//   textSecondary: '#9CA3AF',
//   primary: '#818CF8',
//   primaryLight: '#312E81',
//   success: '#34D399',
//   error: '#F87171',
//   border: '#374151',
//   card: '#1F2937',
//   shadow: '#000000',
// };
