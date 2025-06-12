/**
 * @component ParentNavigator
 * @description Tab navigator for users with the 'parent' role, using react-native-vector-icons.
 * @author kagiso
 * @version 1.0.1
 */

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ParentTabParamList } from '../types/Navigation';
import ParentDashboardScreen from '../screens/parent/ParentDashboardScreen';
// import GradesScreen from '../screens/parent/GradesScreen'; // Placeholder for future screen
import ProfileScreen from '../screens/shared/ProfileScreen';
import { colors } from '../theme/colors';

// Correct import for react-native-vector-icons
import Icon from 'react-native-vector-icons/Ionicons';

const Tab = createBottomTabNavigator<ParentTabParamList>();

/**
 * Defines the tab-based navigation for parents. It provides access to their
 * dashboard, student grades, and profile settings.
 *
 * @returns {JSX.Element} A tab navigator for the parent user interface.
 */
export default function ParentNavigator(): JSX.Element {
  console.log('[Navigation] Rendering ParentNavigator for user with "parent" role.');

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: '#fff',
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: 'gray',
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;

          if (route.name === 'ParentDashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person-circle' : 'person-circle-outline';
          } else if (route.name === 'Grades') {
            iconName = focused ? 'school' : 'school-outline';
          } else {
            // Provide a fallback icon to prevent errors
            iconName = 'alert-circle-outline';
          }

          // Use the imported Icon component
          return <Icon name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="ParentDashboard"
        component={ParentDashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      {/*
      <Tab.Screen
        name="Grades"
        component={GradesScreen}
      />
      */}
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'My Profile' }}
      />
    </Tab.Navigator>
  );
}