import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import LearnScreen from '../../screens/HomeScreen'; // Adjust path & screen as needed

const Stack = createStackNavigator();

export default function LearnTabNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="LearnMain" 
        component={LearnScreen} 
        options={{ title: 'Learn' }} 
      />
      {/* Add more screens related to Learn tab here */}
    </Stack.Navigator>
  );
}
