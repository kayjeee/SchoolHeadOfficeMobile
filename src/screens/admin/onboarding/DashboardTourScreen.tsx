// screens/admin/onboarding/DashboardTourScreen.tsx

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  ScrollView,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AdminOnboardingStackParamList } from '../../navigation/AdminOnboardingNavigator';

const { width } = Dimensions.get('window');

type DashboardTourScreenProps = {
  navigation: StackNavigationProp<AdminOnboardingStackParamList, 'DashboardTour'>;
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

const DashboardTourScreen: React.FC<DashboardTourScreenProps> = ({ navigation }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      navigation.navigate('CreateSurvey');
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      navigation.goBack();
    }
  };

  const handleSkip = () => {
    Alert.alert(
      'Skip Onboarding',
      'Are you sure you want to skip the dashboard tour?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Skip',
          style: 'destructive',
          onPress: () => navigation.navigate('CreateSurvey'),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack}>
          <Text style={styles.headerButton}>Back</Text>
        </TouchableOpacity>

        <Text style={styles.stepCounter}>
          Step {currentStep + 1}/{tourSteps.length}
        </Text>

        <TouchableOpacity onPress={handleSkip}>
          <Text style={styles.headerButton}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Card Content */}
      <ScrollView contentContainerStyle={styles.card}>
        <View style={styles.featureBadge}>
          <Text style={styles.featureText}>{tourSteps[currentStep].feature}</Text>
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>{tourSteps[currentStep].title}</Text>
          <Text style={styles.cardDescription}>{tourSteps[currentStep].description}</Text>
        </View>

        <View style={styles.dotsContainer}>
          {tourSteps.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, index === currentStep && styles.activeDot]}
            />
          ))}
        </View>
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
            <TouchableOpacity style={styles.secondaryButton} onPress={handleBack}>
              <Text style={styles.buttonText}>Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.primaryButton} onPress={handleNext}>
            <Text style={styles.buttonText}>
              {currentStep === tourSteps.length - 1 ? 'Create Survey' : 'Next'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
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
  headerButton: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '500',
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
  featureBadge: {
    backgroundColor: '#E6F7FF',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  featureText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
  },
  cardContent: {
    marginBottom: 24,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  cardDescription: {
    fontSize: 16,
    color: '#6C6C70',
    lineHeight: 24,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5E5EA',
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#007AFF',
    width: 16,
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
  secondaryButton: {
    flex: 1,
    backgroundColor: '#D1D1D6',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFF',
    fontWeight: '500',
    fontSize: 16,
  },
});

export default DashboardTourScreen;
