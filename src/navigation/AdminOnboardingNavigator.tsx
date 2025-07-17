// navigation/AdminOnboardingNavigator.tsx

import React, { useState } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { View, Alert, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

import SchoolProfileScreen from '../screens/admin/onboarding/SchoolProfileScreen';
import CreateAdminMembersScreen from '../screens/admin/onboarding/CreateAdminMembersScreen';
import InviteStaffScreen from '../screens/admin/onboarding/InviteStaffScreen';
import DashboardTourScreen from '../screens/admin/onboarding/DashboardTourScreen';
import { onboardingScreenOptions } from './ScreenOptions';
import { navigate } from './RootNavigation'; // Import global navigate helper

export type AdminOnboardingStackParamList = {
  SchoolProfile: undefined;
  CreateAdminMembers: undefined;
  InviteStaff: { optional: boolean };
  DashboardTour: undefined;
};

interface AdminOnboardingNavigatorProps {
  onSkipOnboarding: () => void; // This prop still informs MainNavigator to update status
  onCompleteOnboarding: () => void; // This prop still informs MainNavigator to update status
}

const Stack = createStackNavigator<AdminOnboardingStackParamList>();

const ProgressDots: React.FC<{ stepIndex: number }> = ({ stepIndex }) => (
  <View style={styles.dotsContainer}>
    {[0, 1, 2, 3].map(i => (
      <View key={i} style={[styles.dot, stepIndex === i && styles.activeDot]} />
    ))}
  </View>
);

const AdminOnboardingNavigator: React.FC<AdminOnboardingNavigatorProps> = ({
  onSkipOnboarding,
  onCompleteOnboarding
}) => {
  const [step, setStep] = useState(0);

  const showSkipAlert = () => {
    Alert.alert(
      'Skip Onboarding?',
      'Are you sure you want to skip setup? Some features may be unavailable.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Skip',
          style: 'destructive',
          onPress: () => {
            onSkipOnboarding(); // Inform MainNavigator to update onboarding status in backend
            // Navigate directly to the Admin Dashboard using the global navigation ref
            navigate('Main', {
              screen: 'Admin',
              params: { screen: 'AdminDashboard' },
            });
          }
        }
      ]
    );
  };

  const screenListeners = (screenName: keyof AdminOnboardingStackParamList, stepIndex: number) => ({
    focus: () => {
      setStep(stepIndex);
      console.log(`[NAVIGATOR][focus] Screen: ${screenName}`);
    },
    beforeRemove: (e: any) => {
      // This listener is blocking back navigation within this stack.
      // The global `navigate` call bypasses this, so it won't interfere with the skip/complete actions.
      if (e.data.action.type === 'GO_BACK') {
        e.preventDefault();
        console.warn('[NAVIGATOR] 🚫 Back navigation blocked during onboarding');
      }
    },
  });

  return (
    <View style={{ flex: 1 }}>
      <ProgressDots stepIndex={step} />
      <Stack.Navigator
        initialRouteName="SchoolProfile"
        screenOptions={{ headerShown: true, gestureEnabled: false }}
      >
        <Stack.Screen
          name="SchoolProfile"
          component={SchoolProfileScreen}
          options={{
            ...onboardingScreenOptions(0.25),
            title: 'School Profile',
            headerRight: () => (
              <Icon
                name="chevron-forward-circle-outline"
                size={24}
                style={styles.navIcon}
                onPress={showSkipAlert} // This will now trigger the global navigation
              />
            ),
          }}
          listeners={screenListeners('SchoolProfile', 0)}
        />
        <Stack.Screen
          name="CreateAdminMembers"
          component={CreateAdminMembersScreen}
          options={{
            ...onboardingScreenOptions(0.5),
            title: 'Create Admins',
          }}
          listeners={screenListeners('CreateAdminMembers', 1)}
        />
        <Stack.Screen
          name="InviteStaff"
          component={InviteStaffScreen}
          options={{
            ...onboardingScreenOptions(0.75),
            title: 'Invite Staff',
          }}
          listeners={screenListeners('InviteStaff', 2)}
        />
        <Stack.Screen
          name="DashboardTour"
          options={{
            ...onboardingScreenOptions(1.0),
            title: 'Dashboard Overview',
          }}
          listeners={screenListeners('DashboardTour', 3)}
        >
          {(props) => (
            <DashboardTourScreen
              {...props}
              // DashboardTourScreen's own onCompleteOnboarding also uses global navigate,
              // so this ensures consistency regardless of where the completion happens.
              onCompleteOnboarding={onCompleteOnboarding}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </View>
  );
};

export default AdminOnboardingNavigator;

const styles = StyleSheet.create({
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: 10,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ccc',
    marginHorizontal: 5,
  },
  activeDot: {
    backgroundColor: '#007bff',
  },
  navIcon: {
    marginRight: 15,
    color: '#555',
  },
});
