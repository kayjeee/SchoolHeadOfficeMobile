// screens/admin/onboarding/DashboardTourScreen.tsx

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AdminOnboardingStackParamList } from '../../../types/Navigation';

import TextButton from '../../../components/atoms/TextButton';
import Button from '../../../components/atoms/Button';
import OnboardingCard from '../../../components/molecules/OnboardingCard';
import PaginationDots from '../../../components/molecules/PaginationDots';
import ConfirmationModal from '../../../components/organisms/ConfirmationModal';

import { nasaLog } from '../../../../auth/nasaLogger';

// Import the global navigate helper for cross-navigator navigation
import { navigate } from '../../../navigation/RootNavigation';

const { width } = Dimensions.get('window');

type DashboardTourScreenProps = {
  navigation: StackNavigationProp<AdminOnboardingStackParamList, 'DashboardTour'>;
  onCompleteOnboarding?: () => void; // Optional - fallback to global navigate if not provided
};

const tourSteps = [
  {
    title: 'Announcements Hub',
    description:
      'Create and manage school-wide announcements with ease. Schedule posts for specific dates and times.',
    feature: '📢 Announcements',
  },
  {
    title: 'Surveys & Feedback',
    description:
      'Gather insights from parents and staff with customizable surveys. Analyze responses in real-time.',
    feature: '📊 Surveys',
  },
  {
    title: 'Direct Messaging',
    description:
      'Communicate directly with parents or groups. Send important updates and receive responses.',
    feature: '💬 Messaging',
  },
  {
    title: 'Analytics Dashboard',
    description:
      'Track engagement metrics and view participation rates across all your communications.',
    feature: '📈 Analytics',
  },
];

const DashboardTourScreen: React.FC<DashboardTourScreenProps> = ({
  navigation,
  onCompleteOnboarding,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [showSkipConfirm, setShowSkipConfirm] = useState(false);

  /**
   * Completes the onboarding process.
   * If an `onCompleteOnboarding` prop is provided, it calls that function.
   * Otherwise, it uses the global `navigate` helper to go to the Admin Dashboard.
   */
  const completeOnboarding = () => {
    if (onCompleteOnboarding) {
      nasaLog('INFO', 'DashboardTourScreen', 'Using onCompleteOnboarding prop to complete tour.');
      onCompleteOnboarding();
    } else {
      nasaLog('WARN', 'DashboardTourScreen', 'onCompleteOnboarding prop missing, using global navigate to AdminDashboard.');
      // Navigate from root: 'Main' is the name of the MainNavigator in AppNavigator,
      // 'Admin' is the name of the AdminNavigator within MainNavigator,
      // 'AdminDashboard' is the name of the screen within AdminNavigator.
      navigate('Main', {
        screen: 'Admin',
        params: { screen: 'AdminDashboard' },
      });
    }
  };

  /**
   * Handles the progression to the next step in the tour or completes the onboarding.
   */
  const handleNext = () => {
    nasaLog('INFO', 'DashboardTourScreen', `Next pressed on step ${currentStep + 1}`);
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      nasaLog('INFO', 'DashboardTourScreen', 'Completed last step, triggering onboarding completion.');
      completeOnboarding();
    }
  };

  /**
   * Handles going back to the previous step or navigating back in the stack.
   */
  const handleBack = () => {
    nasaLog('INFO', 'DashboardTourScreen', `Back pressed on step ${currentStep + 1}`);
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      nasaLog('INFO', 'DashboardTourScreen', 'At first step, navigating back in stack.');
      navigation.goBack();
    }
  };

  /**
   * Shows the skip confirmation modal.
   */
  const handleSkip = () => {
    nasaLog('INFO', 'DashboardTourScreen', 'Skip pressed, showing confirmation modal.');
    setShowSkipConfirm(true);
  };

  /**
   * Confirms skipping the tour and completes onboarding.
   */
  const confirmSkip = () => {
    nasaLog('INFO', 'DashboardTourScreen', 'Skip confirmed, completing onboarding.');
    setShowSkipConfirm(false);
    completeOnboarding();
  };

  /**
   * Cancels skipping the tour.
   */
  const cancelSkip = () => {
    nasaLog('INFO', 'DashboardTourScreen', 'Skip cancelled.');
    setShowSkipConfirm(false);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TextButton title="Back" onPress={handleBack} />
        <Text style={styles.stepCounter}>
          Step {currentStep + 1}/{tourSteps.length}
        </Text>
        <TextButton title="Skip" onPress={handleSkip} />
      </View>

      {/* Card Content */}
      <ScrollView contentContainerStyle={styles.card}>
        <OnboardingCard
          featureText={tourSteps[currentStep].feature}
          title={tourSteps[currentStep].title}
          description={tourSteps[currentStep].description}
        >
          <PaginationDots totalSteps={tourSteps.length} currentIndex={currentStep} />
        </OnboardingCard>
      </ScrollView>

      {/* Tooltip */}
      <View style={styles.tooltip}>
        <Text style={styles.tooltipText}>Tap 'Next' to explore features</Text>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.progressBarBackground}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${((currentStep + 1) / tourSteps.length) * 100}%` },
            ]}
          />
        </View>

        <View style={styles.buttonRow}>
          {currentStep > 0 && (
            <Button
              title="Back"
              onPress={handleBack}
              style={styles.secondaryButton}
              textStyle={styles.secondaryButtonText}
            />
          )}
          <Button
            title={currentStep === tourSteps.length - 1 ? 'Complete Tour' : 'Next'}
            onPress={handleNext}
            style={styles.primaryButton}
            textStyle={styles.primaryButtonText}
          />
        </View>
      </View>

      {/* Skip Confirmation Modal */}
      <ConfirmationModal
        visible={showSkipConfirm}
        title="Skip Onboarding?"
        message="Are you sure you want to skip the dashboard tour? You can explore features later."
        onConfirm={confirmSkip}
        onCancel={cancelSkip}
        confirmText="Skip"
        cancelText="Cancel"
        isDestructive={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  stepCounter: {
    fontSize: 16,
    color: '#8E8E93',
  },
  card: {
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
    minHeight: 300,
    justifyContent: 'center',
  },
  tooltip: {
    backgroundColor: '#F2F2F7',
    padding: 12,
    borderRadius: 8,
    alignSelf: 'center',
    marginBottom: 32,
  },
  tooltipText: {
    color: '#8E8E93',
    fontSize: 14,
  },
  footer: {
    paddingTop: 12,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#E5E5EA',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressBarFill: {
    height: 8,
    backgroundColor: '#007AFF',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFF',
    fontWeight: '500',
    fontSize: 16,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#D1D1D6',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#1C1C1E',
    fontWeight: '500',
    fontSize: 16,
  },
});

export default DashboardTourScreen;
