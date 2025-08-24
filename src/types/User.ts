/**
 * @file src/types/User.ts
 * @description Defines the type structures for user-related data including onboarding status.
 * @author kagiso
 * @version 1.1.0
 */

// Import the School interface as it will be part of the UserProfile when populated
import { School } from './School';

/**
 * @typedef {string} UserRole
 * @description A type representing the possible roles a user can have.
 * These roles are expected to be provided by the Auth0 token.
 */
export type UserRole = 'admin' | 'parent' | 'student' | 'guest';

/**
 * @interface OnboardingStatus
 * @description Tracks the completion status of various onboarding steps for new users.
 * This helps guide users through the initial setup process and ensures all
 * necessary configuration steps are completed.
 */
export interface OnboardingStatus {
  /** Whether the user has completed creating grade/class structures */
  createGrades: boolean;
  
  /** Whether the user has uploaded learner/student data */
  uploadLearners: boolean;
  
  /** Whether the user has sent invitation emails to stakeholders */
  sendInvites: boolean;
  
  /** Whether the admin user has completed their specific onboarding steps. */
  adminOnboardingCompleted: boolean;

  /** Whether the parent user has completed their specific onboarding steps. */
  parentOnboardingCompleted: boolean;

  /** Whether the guest user has completed their specific onboarding steps. */
  guestOnboardingCompleted: boolean;
  
  /** Whether the entire onboarding process has been completed */
  completed: boolean;

  /** Timestamp of the last update to the onboarding status. */
  lastUpdated: string | Date | null;
}

/**
 * @interface UserProfile
 * @description Represents the complete user profile object, combining data
 * from Auth0 and our application's backend (via Apollo/MongoDB).
 * It includes associated school IDs, optionally populated school objects,
 * and onboarding status tracking for new users.
 */
export interface UserProfile {
  /** The unique subject identifier from Auth0 (user.sub) */
  auth0_id: string;
  
  /** The user's full name */
  name: string;
  
  /** The user's email. Can be null for social login providers */
  email: string | null;
  
  /** URL to the user's profile picture */
  picture?: string;
  
  /** An array of roles assigned to the user */
  roles: UserRole[];
  
  /** * An array of string IDs for schools associated with the user.
   * This comes directly from the backend (MongoDB's has_and_belongs_to_many association).
   */
  school_ids?: string[];
  
  /** * An optional array of fully populated School objects.
   * This is typically available when the 'school_ids' association is populated
   * by GraphQL resolvers or other data fetching logic.
   */
  schools?: School[];

  /** User's account status */
  status: 'active' | 'inactive' | 'suspended' | 'deleted';
  
  /** Timestamp of last login */
  last_login: Date | string | null;

  /**
   * Tracks the user's progress through the initial onboarding workflow.
   * This helps ensure new users complete all necessary setup steps.
   */
  onboardingStatus: OnboardingStatus;
}