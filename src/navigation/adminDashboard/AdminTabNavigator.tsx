import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import AdminDashboardScreen from '../../screens/admin/AdminDashboardScreen'; // Adjust path & screen as needed
import ManageUsersScreen from '../../screens/HomeScreen'; // Example additional screen

const Stack = createStackNavigator();

export default function AdminTabNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="AdminDashboard" 
        component={AdminDashboardScreen} 
        options={{ title: 'Admin Dashboard' }} 
      />
      <Stack.Screen 
        name="ManageUsers" 
        component={ManageUsersScreen} 
        options={{ title: 'Manage Users' }} 
      />
      {/* Add more admin-related screens here */}
    </Stack.Navigator>
  );
}
