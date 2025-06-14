/**
 * @file src/types/User.ts
 * @description Defines the type structures for user-related data.
 * @author kagiso
 * @version 1.0.0
 */

/**
 * @typedef {string} UserRole
 * @description A type representing the possible roles a user can have.
 * These roles are expected to be provided by the Auth0 token.
 */
export type UserRole = 'admin' | 'parent' | 'student' | 'guest';

/**
 * @interface UserProfile
 * @description Represents the complete user profile object, combining data
 * from Auth0 and our application's backend (via Apollo/MongoDB).
 */
export interface UserProfile {
  auth0_id: string;        // The unique subject identifier from Auth0 (user.sub)
  name: string;           // The user's full name.
  email: string | null;   // The user's email. Can be null for social providers.
  picture?: string;       // URL to the user's profile picture.
  roles: UserRole[];      // An array of roles assigned to the user.
}