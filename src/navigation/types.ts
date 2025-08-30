// src/navigation/types.ts

/**
 * @file Navigation type definitions
 * @description Centralized type definitions for React Navigation.
 * @author Gemini
 * @version 1.0.0
 * @created 2025-08-22
 */

/**
 * Defines the parameters for the Admin Onboarding stack navigator.
 * Each key represents a screen name, and the value is the type of the
 * parameters it accepts. 'undefined' indicates the screen accepts no parameters.
 */
export type AdminOnboardingStackParamList = {
  // The first step of the onboarding process, for setting up the school profile.
  SchoolProfile: undefined;
  
  // The screen for creating the first admin/members.
  // We can pass the new school's ID to this screen if needed.
  CreateAdminMembers: { schoolId: string } | undefined;

  // The screen for creating grades.
  CreateGrades: undefined;

  // The screen for uploading learner information.
  UploadLearners: undefined;

  // The screen for sending out invitations.
  SendInvites: undefined;

  // The final screen in the onboarding process, showing a tour of the dashboard.
  DashboardTour: undefined;
};