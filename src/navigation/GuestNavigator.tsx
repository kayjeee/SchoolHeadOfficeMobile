/**
 * @component GuestNavigator
 * @description Tab-based navigator for guest users with limited access to public information
 * and basic school features. Designed for visitors, prospective parents, or users with
 * restricted access permissions.
 * @author kagiso
 * @version 1.0.0
 */

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAuth } from '../../auth/AuthContext';

// Import screens (you'll need to create these)
import GuestHomeScreen from '../screens/guest/GuestHomeScreen';
import SchoolInfoScreen from '../screens/guest/SchoolInfoScreen';
import PublicEventsScreen from '../screens/guest/PublicEventsScreen';
import ContactScreen from '../screens/guest/ContactScreen';
import ProfileScreen from '../screens/shared/ProfileScreen'; // Shared profile screen

// Type definitions for Guest navigation
export type GuestTabParamList = {
  Home: undefined;
  SchoolInfo: undefined;
  Events: undefined;
  Contact: undefined;
  Profile: undefined;
};

export type GuestStackParamList = {
  Main: undefined;
  EventDetails: { eventId: string };
  SchoolDetails: { schoolId: string };
};

const Tab = createBottomTabNavigator<GuestTabParamList>();
const Stack = createStackNavigator<GuestStackParamList>();

/**
 * Tab Navigator for Guest Users
 * Provides access to public information and basic features
 */
const GuestTabNavigator = (): JSX.Element => {
  const { user } = useAuth();
  
  console.log(`[Navigation] GuestTabNavigator initialized for user: ${user?.email || 'unknown'}`);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;

          switch (route.name) {
            case 'Home':
              iconName = 'home';
              break;
            case 'SchoolInfo':
              iconName = 'school';
              break;
            case 'Events':
              iconName = 'event';
              break;
            case 'Contact':
              iconName = 'contact-mail';
              break;
            case 'Profile':
              iconName = 'person';
              break;
            default:
              iconName = 'help';
          }

          console.log(`[Navigation] Guest tab icon rendered: ${route.name} (${iconName})`);
          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        headerStyle: {
          backgroundColor: '#F8F9FA',
        },
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
        headerTintColor: '#000',
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={GuestHomeScreen}
        options={{
          title: 'Welcome',
          headerTitle: 'Guest Access',
        }}
      />
      
      <Tab.Screen 
        name="SchoolInfo" 
        component={SchoolInfoScreen}
        options={{
          title: 'Schools',
          headerTitle: 'School Information',
        }}
      />
      
      <Tab.Screen 
        name="Events" 
        component={PublicEventsScreen}
        options={{
          title: 'Events',
          headerTitle: 'Public Events',
        }}
      />
      
      <Tab.Screen 
        name="Contact" 
        component={ContactScreen}
        options={{
          title: 'Contact',
          headerTitle: 'Contact Us',
        }}
      />
      
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{
          title: 'Profile',
          headerTitle: 'My Profile',
        }}
      />
    </Tab.Navigator>
  );
};

/**
 * Stack Navigator wrapper for Guest navigation
 * Handles modal screens and detailed views
 */
const GuestStackNavigator = (): JSX.Element => {
  console.log('[Navigation] GuestStackNavigator initialized');
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#F8F9FA',
        },
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
        headerTintColor: '#000',
        cardStyle: { backgroundColor: '#FFFFFF' },
      }}
    >
      <Stack.Screen 
        name="Main" 
        component={GuestTabNavigator}
        options={{ headerShown: false }}
      />
      
      {/* Modal screens for detailed views */}
      <Stack.Screen 
        name="EventDetails" 
        component={PublicEventsScreen} // You can create a dedicated EventDetailsScreen
        options={({ route }) => ({
          title: 'Event Details',
          presentation: 'modal',
          headerBackTitle: 'Back',
        })}
      />
      
      <Stack.Screen 
        name="SchoolDetails" 
        component={SchoolInfoScreen} // You can create a dedicated SchoolDetailsScreen
        options={({ route }) => ({
          title: 'School Details',
          presentation: 'modal',
          headerBackTitle: 'Back',
        })}
      />
    </Stack.Navigator>
  );
};

/**
 * Main Guest Navigator Component
 * Entry point for guest user navigation experience
 */
export default function GuestNavigator(): JSX.Element {
  const { user } = useAuth();
  
  console.log(`[Navigation] GuestNavigator rendered for user: ${user?.email || 'unknown'} with roles: [${user?.roles?.join(', ') || 'none'}]`);
  
  // Verify user has guest role (additional safety check)
  if (!user?.roles?.includes('guest')) {
    console.warn('[Navigation] GuestNavigator rendered for user without guest role. This may indicate a navigation error.');
  }
  
  return <GuestStackNavigator />;
}

// Export types for use in other components
export type { GuestTabParamList, GuestStackParamList };