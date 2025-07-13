// navigation/ScreenOptions.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { StackNavigationOptions } from '@react-navigation/stack';
import { Platform } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

// Common header styles for all screens
export const screenOptions: StackNavigationOptions = {
  headerStyle: {
    backgroundColor: colors.primary,
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 0,
  },
  headerTintColor: colors.white,
  headerTitleStyle: {
    fontFamily: typography.primaryBold,
    fontSize: 18,
  },
  headerBackTitleVisible: false,
  headerTitleAlign: 'center',
  headerLeftContainerStyle: {
    paddingLeft: Platform.OS === 'ios' ? 8 : 16,
  },
  headerRightContainerStyle: {
    paddingRight: Platform.OS === 'ios' ? 8 : 16,
  },
  cardStyle: {
    backgroundColor: colors.background,
  },
  cardShadowEnabled: false,
  transitionSpec: {
    open: {
      animation: 'spring',
      config: {
        stiffness: 1000,
        damping: 500,
        mass: 3,
        overshootClamping: true,
        restDisplacementThreshold: 0.01,
        restSpeedThreshold: 0.01,
      },
    },
    close: {
      animation: 'spring',
      config: {
        stiffness: 1000,
        damping: 500,
        mass: 3,
        overshootClamping: true,
        restDisplacementThreshold: 0.01,
        restSpeedThreshold: 0.01,
      },
    },
  },
};

// Progress bar component for header
const ProgressBar = ({ progress }: { progress: number }) => (
  <View style={progressStyles.container}>
    <View style={progressStyles.bar}>
      <View 
        style={[
          progressStyles.fill, 
          { width: `${progress * 100}%` }
        ]} 
      />
    </View>
    <Text style={progressStyles.text}>
      Step {Math.round(progress * 5)} of 5
    </Text>
  </View>
);

const progressStyles = StyleSheet.create({
  container: {
    width: 150,
    alignItems: 'center',
  },
  bar: {
    height: 4,
    width: '100%',
    backgroundColor: colors.lightGray,
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.white,
  },
  text: {
    marginTop: 4,
    color: colors.white,
    fontSize: 12,
    fontFamily: typography.primary,
  },
});

// Options for onboarding screens with progress indicator
export const onboardingScreenOptions = (
  progress: number,
  showBack: boolean = true
): StackNavigationOptions => ({
  ...screenOptions,
  headerTitle: () => <ProgressBar progress={progress} />,
  headerLeft: showBack ? undefined : () => null,
});

// Skip button for optional steps
export const SkipButton = ({ onPress }: { onPress: () => void }) => (
  <TouchableOpacity
    style={skipButtonStyles.container}
    onPress={onPress}
  >
    <Text style={skipButtonStyles.text}>Skip</Text>
  </TouchableOpacity>
);

const skipButtonStyles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  text: {
    color: colors.white,
    fontFamily: typography.primary,
    fontSize: 16,
  },
});

// Next button for onboarding
export const NextButton = ({ 
  onPress, 
  disabled = false 
}: { 
  onPress: () => void;
  disabled?: boolean;
}) => (
  <TouchableOpacity
    style={[
      nextButtonStyles.container,
      disabled && nextButtonStyles.disabled
    ]}
    onPress={onPress}
    disabled={disabled}
  >
    <Text style={nextButtonStyles.text}>Next</Text>
    <Icon 
      name="chevron-right" 
      size={20} 
      color={colors.white} 
    />
  </TouchableOpacity>
);

const nextButtonStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  text: {
    color: colors.white,
    fontFamily: typography.primaryBold,
    fontSize: 16,
    marginRight: 4,
  },
  disabled: {
    opacity: 0.5,
  },
});