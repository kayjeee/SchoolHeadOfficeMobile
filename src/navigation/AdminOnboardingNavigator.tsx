// navigation/AdminOnboardingNavigator.tsx
import { createStackNavigator } from '@react-navigation/stack';
import CreateGradesScreen from '../screens/admin/onboarding/CreateGradesScreen';
import UploadLearnersScreen from '../screens/admin/onboarding/UploadLearnersScreen';
import SendInvitesScreen from '../screens/admin/onboarding/SendInvitesScreen';

const Stack = createStackNavigator();

export default function AdminOnboardingNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CreateGrades" component={CreateGradesScreen} />
      <Stack.Screen name="UploadLearners" component={UploadLearnersScreen} />
      <Stack.Screen name="SendInvites" component={SendInvitesScreen} />
    </Stack.Navigator>
  );
}