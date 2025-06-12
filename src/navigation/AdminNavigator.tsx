/**
 * @component AdminNavigator
 * @description Tab navigator for users with the 'admin' role.
 * @author kagiso
 * @version 1.0.0
 */

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AdminTabParamList } from '../types/Navigation';
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen'; // Placeholder
import ProfileScreen from '../screens/shared/ProfileScreen'; // Placeholder

const Tab = createBottomTabNavigator<AdminTabParamList>();

/**
 * Defines the tab-based navigation for administrators. It provides access
 * to admin-specific functionality like dashboards and user management.
 * 
 * @returns {JSX.Element} A tab navigator for the admin user interface.
 */
export default function AdminNavigator(): JSX.Element {
  console.log('[Navigation] Rendering AdminNavigator for user with "admin" role.');
  return (
    <Tab.Navigator screenOptions={{ headerShown: true }}>
      <Tab.Screen name="AdminDashboard" component={AdminDashboardScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}