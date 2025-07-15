import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../../screens/HomeScreen'; // Adjust path & screen as needed

const Stack = createStackNavigator();

export default function HomeTabNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="HomeMain" 
        component={HomeScreen} 
        options={{ title: 'Home' }} 
      />
      {/* Add more screens related to Home tab here */}
    </Stack.Navigator>
  );
}
