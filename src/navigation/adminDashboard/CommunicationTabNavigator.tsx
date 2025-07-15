import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import CommunicationScreen from '../../screens/HomeScreen'; // Adjust path & screen as needed

const Stack = createStackNavigator();

export default function CommunicationTabNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="CommunicationMain" 
        component={CommunicationScreen} 
        options={{ title: 'Communication' }} 
      />
      {/* Add more screens related to Communication tab here */}
    </Stack.Navigator>
  );
}
