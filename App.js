import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';

// Screen Imports
import DashboardScreen from './src/screens/DashboardScreen';
import CheckInScreen from './src/screens/CheckInScreen';
import ResetScreen from './src/screens/ResetScreen';
import StatsScreen from './src/screens/StatsScreen';
import HealthTrackerScreen from './src/screens/HealthTrackerScreen';
// import AIChatScreen from './src/screens/AIChatScreen';
import ChallengeScreen from './src/screens/ChallengeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import NotificationService from './src/services/NotificationService';

const Tab = createBottomTabNavigator();

function AppNavigator() {
  const theme = useTheme();

  // 1. Safety Check: Wait for theme to load from AsyncStorage
  if (!theme || !theme.colors) {
    return null; // Or a loading spinner
  }

  const { colors, isDark } = theme;

  useEffect(() => {
    NotificationService.setupNotifications();
    NotificationService.scheduleDailyReminders();
  }, []);

  // 2. Create the Navigation Theme
  // We extend the default React Navigation themes to ensure 'fonts' are included
  const baseTheme = isDark ? DarkTheme : DefaultTheme;
  
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.text,
      border: colors.border,
      notification: colors.primary,
    },
  };

  return (
    <>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <NavigationContainer theme={navigationTheme}>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
              const icons = {
                Dashboard: focused ? 'home' : 'home-outline',
                'Check-In': focused ? 'checkbox' : 'checkbox-outline',
                Reset: focused ? 'refresh' : 'refresh-outline',
                Stats: focused ? 'stats-chart' : 'stats-chart-outline',
                Health: focused ? 'medical' : 'medical-outline',
                'AI Chat': focused ? 'chatbubbles' : 'chatbubbles-outline',
                Challenge: focused ? 'trophy' : 'trophy-outline',
                Profile: focused ? 'person' : 'person-outline',
              };
              return <Ionicons name={icons[route.name]} size={size} color={color} />;
            },
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textSecondary,
            headerStyle: {
              backgroundColor: colors.primary,
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
            tabBarStyle: {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
              paddingBottom: 8,
              paddingTop: 8,
              height: 70,
            },
            tabBarLabelStyle: {
              fontSize: 11,
              marginBottom: 4,
            },
            tabBarItemStyle: {
              paddingVertical: 4,
            },
          })}
        >
          <Tab.Screen name="Dashboard" component={DashboardScreen} />
          <Tab.Screen name="Stats" component={StatsScreen} />
          <Tab.Screen name="Health" component={HealthTrackerScreen} />
          {/* <Tab.Screen name="AI Chat" component={AIChatScreen} /> */}
          <Tab.Screen name="Challenge" component={ChallengeScreen} />
          <Tab.Screen name="Check-In" component={CheckInScreen} />
          <Tab.Screen name="Reset" component={ResetScreen} />
          <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}