/**
 * @file src/types/Navigation.ts
 * @description Defines TypeScript types for react-navigation parameters.
 * @author kagiso
 * @version 1.0.1
 */
import { NavigatorScreenParams } from '@react-navigation/native';

/**
 * @typedef RootStackParamList
 * @description Type definition for the top-level navigator. It contains the primary
 * navigation flows of the application: Auth (unauthenticated) and Main (authenticated).
 * This type isn't used in a Stack.Navigator directly but conceptually represents the app's structure.
 */
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<AdminTabParamList | ParentTabParamList>; // Union of all possible main navigators
};

/**
 * @typedef AuthStackParamList
 * @description Type definition for the parameters of screens within the AuthNavigator.
 * This ensures type safety when navigating between authentication screens.
 */
export type AuthStackParamList = {
  Login: undefined;
  CompleteProfile: {
    auth0Id: string;
    name: string;
  };
};

/**
 * @typedef AdminTabParamList
 * @description Type definition for the parameters of screens within the AdminNavigator's tabs.
 */
export type AdminTabParamList = {
  AdminDashboard: undefined;
  ManageUsers: undefined;
  Profile: undefined;
};

/**
 * @typedef ParentTabParamList
 * @description Type definition for the parameters of screens within the ParentNavigator's tabs.
 */
export type ParentTabParamList = {
  ParentDashboard: undefined;
  Grades: undefined;
  Profile: undefined;
};