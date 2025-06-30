// navigation/ParentOnboardingNavigator.tsx
/**
 * @fileoverview Parent Onboarding Navigator
 * @description Defines the stack navigator for the parent onboarding flow.
 * Ensures a guided experience for parents to select a school, request access,
 * confirm identity, select child's grade, and optionally share details.
 */
import { createStackNavigator } from '@react-navigation/stack';
import SelectSchoolScreen from '../screens/parent/onboarding/SelectSchoolScreen';
import RequestAccessScreen from '../screens/parent/onboarding/RequestAccessScreen';
import SwearHonestyScreen from '../screens/parent/onboarding/SwearHonestyScreen';
import SelectChildGradeScreen from '../screens/parent/onboarding/SelectChildGradeScreen';
import ShareDetailsScreen from '../screens/parent/onboarding/ShareDetailsScreen';

const Stack = createStackNavigator();

export default function ParentOnboardingNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Step 1: Select a school */}
      <Stack.Screen name="SelectSchool" component={SelectSchoolScreen} />
      {/* Step 2: Request access to the selected school */}
      <Stack.Screen name="RequestAccess" component={RequestAccessScreen} />
      {/* Step 3: Swear honesty about identity */}
      <Stack.Screen name="SwearHonesty" component={SwearHonestyScreen} />
      {/* Step 4: Select child's grade */}
      <Stack.Screen name="SelectChildGrade" component={SelectChildGradeScreen} />
      {/* Step 5 (Optional): Enter details and share page */}
      <Stack.Screen name="ShareDetails" component={ShareDetailsScreen} />
    </Stack.Navigator>
  );
}
