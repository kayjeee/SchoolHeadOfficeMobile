// types/Navigation.ts
import { NavigatorScreenParams } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// Root Navigation Types
export type RootStackParamList = {
  AuthNavigator: NavigatorScreenParams<AuthStackParamList>;
  MainNavigator: NavigatorScreenParams<MainStackParamList>;
  Splash: undefined;
};

// Authentication Stack
export type AuthStackParamList = {
  Login: undefined;
  CompleteProfile: { userId: string };
};

// Main App Navigation
export type MainStackParamList = {
  AdminOnboardingNavigator: NavigatorScreenParams<AdminOnboardingStackParamList>;
  AdminNavigator: NavigatorScreenParams<AdminTabParamList>;
  ParentNavigator: NavigatorScreenParams<ParentTabParamList>;
  GuestNavigator: NavigatorScreenParams<GuestTabParamList>;
};

// Admin Onboarding Flow
export type AdminOnboardingStackParamList = {
  SchoolProfile: undefined;
  CreateAdminMembers: undefined;
  InviteStaff: { optional: boolean };
  DashboardTour: undefined;
};

// Admin Tab Navigator
export type AdminTabParamList = {
  AdminDashboard: undefined;  // Corrected name
  UserManagement: undefined;
  Reports: { reportType?: string };
  Profile: undefined;
};

// Parent Tab Navigator
export type ParentTabParamList = {
  ParentDashboard: undefined;
  ChildProfile: { childId: string };
  Communication: undefined;
};

// Guest Tab Navigator
export type GuestTabParamList = {
  GuestHome: undefined;
  Contact: undefined;
  PublicEvents: undefined;
};

// Create stack navigators for type-safe useNavigation hook
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

export const RootStack = createNativeStackNavigator<RootStackParamList>();
export const AuthStack = createNativeStackNavigator<AuthStackParamList>();
export const MainStack = createNativeStackNavigator<MainStackParamList>();
export const AdminOnboardingStack = createNativeStackNavigator<AdminOnboardingStackParamList>();
export const AdminTab = createBottomTabNavigator<AdminTabParamList>();
export const ParentTab = createBottomTabNavigator<ParentTabParamList>();
export const GuestTab = createBottomTabNavigator<GuestTabParamList>();