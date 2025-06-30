// navigation/GuestOnboardingNavigator.tsx
/**
 * @fileoverview Guest Onboarding Navigator
 * @description Defines the stack navigator for the guest onboarding flow.
 * Provides a streamlined experience for guests to enter their details
 * and optionally share the application.
 */
import { createStackNavigator } from '@react-navigation/stack';
import GuestDetailsScreen from '../screens/guest/onboarding/GuestDetailsScreen';
import GuestSharePageScreen from '../screens/guest/onboarding/GuestSharePageScreen';

const Stack = createStackNavigator();

export default function GuestOnboardingNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Step 1: Enter guest details */}
      <Stack.Screen name="GuestDetails" component={GuestDetailsScreen} />
      {/* Step 2 (Optional): Share the page on social media */}
      <Stack.Screen name="GuestSharePage" component={GuestSharePageScreen} />
    </Stack.Navigator>
  );
}
