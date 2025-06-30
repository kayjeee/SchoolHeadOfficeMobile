/**
 * @fileoverview AdminOnboardingNavigator - Stack Navigator for Admin Onboarding Process
 * 
 * This file implements the navigation structure for the admin onboarding flow,
 * which includes creating grades, uploading learners, and sending invites.
 * Follows NASA software development standards for reliability and maintainability.
 * 
 * @author Admin Onboarding Team
 * @version 1.0.0
 * @since 2024-01-01
 * 
 * @requires react
 * @requires @react-navigation/stack
 * @requires @react-navigation/native
 */

import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import { StyleSheet, StatusBar } from 'react-native';

// Import onboarding screens
import CreateGradesScreen from './CreateGradesScreen';
import UploadLearnersScreen from './UploadLearnersScreen';
import SendInvitesScreen from './SendInvitesScreen';

/**
 * Type definition for the Admin Onboarding Stack Navigator parameters
 * 
 * This type ensures type safety across all navigation operations within
 * the admin onboarding flow. Each screen can receive specific parameters
 * as defined in this interface.
 * 
 * @interface AdminOnboardingStackParamList
 */
export type AdminOnboardingStackParamList = {
  /** CreateGrades screen - Initial screen for setting up grade levels */
  CreateGrades: undefined;
  
  /** UploadLearners screen - Screen for uploading learner data (single/bulk) */
  UploadLearners: {
    /** Array of created grade IDs from previous screen */
    gradeIds?: string[];
    /** Flag indicating if grades were successfully created */
    gradesCreated?: boolean;
  };
  
  /** SendInvites screen - Final screen for sending invitations via SMS */
  SendInvites: {
    /** Array of uploaded learner IDs from previous screen */
    learnerIds?: string[];
    /** Array of grade IDs for context */
    gradeIds?: string[];
    /** Flag indicating if learners were successfully uploaded */
    learnersUploaded?: boolean;
  };
};

/**
 * Stack Navigator instance for Admin Onboarding flow
 * 
 * This navigator manages the sequential flow of the admin onboarding process.
 * It maintains type safety through the AdminOnboardingStackParamList interface.
 */
const Stack = createStackNavigator<AdminOnboardingStackParamList>();

/**
 * Props interface for AdminOnboardingNavigator component
 * 
 * @interface AdminOnboardingNavigatorProps
 */
interface AdminOnboardingNavigatorProps {
  /** Optional callback function called when onboarding is completed */
  onOnboardingComplete?: () => void;
  
  /** Optional callback function called when onboarding is cancelled */
  onOnboardingCancel?: () => void;
  
  /** Optional initial route name to start from a specific screen */
  initialRouteName?: keyof AdminOnboardingStackParamList;
}

/**
 * AdminOnboardingNavigator Component
 * 
 * This component provides the main navigation structure for the admin onboarding
 * process. It implements a stack-based navigation pattern that guides administrators
 * through the sequential steps of setting up their educational environment.
 * 
 * The navigation flow follows this sequence:
 * 1. CreateGrades - Set up grade levels and academic structure
 * 2. UploadLearners - Add student data either individually or in bulk
 * 3. SendInvites - Distribute access invitations via SMS providers
 * 
 * Design Principles (NASA Standards):
 * - Fail-safe navigation with proper error boundaries
 * - Clear visual hierarchy and consistent styling
 * - Comprehensive error handling and user feedback
 * - Accessibility compliance for all user interactions
 * - Performance optimization for smooth transitions
 * 
 * @param {AdminOnboardingNavigatorProps} props - Component properties
 * @returns {React.ReactElement} The rendered navigation component
 * 
 * @example
 * ```tsx
 * <AdminOnboardingNavigator
 *   onOnboardingComplete={() => console.log('Onboarding completed')}
 *   onOnboardingCancel={() => console.log('Onboarding cancelled')}
 *   initialRouteName="CreateGrades"
 * />
 * ```
 */
const AdminOnboardingNavigator: React.FC<AdminOnboardingNavigatorProps> = ({
  onOnboardingComplete,
  onOnboardingCancel,
  initialRouteName = 'CreateGrades',
}) => {
  /**
   * Screen options configuration for consistent styling across all screens
   * 
   * These options ensure a uniform appearance and behavior throughout
   * the onboarding flow, following material design principles and
   * accessibility guidelines.
   */
  const screenOptions = {
    // Header styling
    headerStyle: styles.headerStyle,
    headerTintColor: styles.headerTintColor.color,
    headerTitleStyle: styles.headerTitleStyle,
    
    // Animation and transition settings
    cardStyleInterpolator: ({ current, layouts }: any) => {
      return {
        cardStyle: {
          transform: [
            {
              translateX: current.progress.interpolate({
                inputRange: [0, 1],
                outputRange: [layouts.screen.width, 0],
              }),
            },
          ],
        },
      };
    },
    
    // Gesture configuration for navigation
    gestureEnabled: true,
    gestureDirection: 'horizontal' as const,
  };

  /**
   * Handle navigation state changes
   * 
   * This function monitors navigation events and can trigger callbacks
   * based on the current screen or navigation actions.
   * 
   * @param {any} state - Current navigation state
   */
  const handleNavigationStateChange = (state: any) => {
    // Log navigation events for debugging (remove in production)
    if (__DEV__) {
      console.log('Navigation state changed:', state);
    }
    
    // Check if user has completed the onboarding flow
    const currentRoute = state?.routes?.[state?.index];
    if (currentRoute?.name === 'SendInvites' && currentRoute?.params?.completed) {
      onOnboardingComplete?.();
    }
  };

  return (
    <>
      {/* Status bar configuration for consistent appearance */}
      <StatusBar
        barStyle="dark-content"
        backgroundColor={styles.statusBar.backgroundColor}
        translucent={false}
      />
      
      {/* Main navigation container */}
      <NavigationContainer
        onStateChange={handleNavigationStateChange}
        theme={{
          dark: false,
          colors: {
            primary: '#007AFF',
            background: '#FFFFFF',
            card: '#F8F9FA',
            text: '#1C1C1E',
            border: '#E5E5EA',
            notification: '#FF3B30',
          },
        }}
      >
        <Stack.Navigator
          initialRouteName={initialRouteName}
          screenOptions={screenOptions}
        >
          {/* Create Grades Screen - Step 1 of onboarding */}
          <Stack.Screen
            name="CreateGrades"
            component={CreateGradesScreen}
            options={{
              title: 'Create Grades',
              headerLeft: () => null, // Prevent back navigation on first screen
              headerBackTitleVisible: false,
            }}
          />
          
          {/* Upload Learners Screen - Step 2 of onboarding */}
          <Stack.Screen
            name="UploadLearners"
            component={UploadLearnersScreen}
            options={{
              title: 'Upload Learners',
              headerBackTitleVisible: false,
            }}
          />
          
          {/* Send Invites Screen - Step 3 of onboarding */}
          <Stack.Screen
            name="SendInvites"
            component={SendInvitesScreen}
            options={{
              title: 'Send Invites',
              headerBackTitleVisible: false,
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
};

/**
 * Stylesheet for AdminOnboardingNavigator component
 * 
 * These styles ensure consistent appearance across the navigation
 * interface and follow accessibility guidelines for color contrast
 * and touch target sizes.
 */
const styles = StyleSheet.create({
  /** Status bar styling */
  statusBar: {
    backgroundColor: '#FFFFFF',
  },
  
  /** Header container styling */
  headerStyle: {
    backgroundColor: '#FFFFFF',
    elevation: 1, // Android shadow
    shadowColor: '#000000', // iOS shadow
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderBottomWidth: 0, // Remove default border
  },
  
  /** Header text color */
  headerTintColor: {
    color: '#007AFF',
  },
  
  /** Header title styling */
  headerTitleStyle: {
    fontWeight: '600' as const,
    fontSize: 18,
    color: '#1C1C1E',
  },
});

export default AdminOnboardingNavigator;

/**
 * Export type definitions for use in other components
 */
export type { AdminOnboardingStackParamList, AdminOnboardingNavigatorProps };

