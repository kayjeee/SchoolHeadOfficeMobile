/**
 * @file src/types/User.ts
 * @description Defines the type structures for user-related data.
 * @author kagiso
 * @version 1.0.0
 */

// Import the School interface as it will be part of the UserProfile when populated
import { School } from './School'; // Assuming School.ts defines the School interface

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
 * It now includes associated school IDs and optionally populated school objects.
 */
export interface UserProfile {
  auth0_id: string;         // The unique subject identifier from Auth0 (user.sub)
  name: string;             // The user's full name.
  email: string | null;     // The user's email. Can be null for social providers.
  picture?: string;         // URL to the user's profile picture.
  roles: UserRole[];        // An array of roles assigned to the user.
  school_ids?: string[];    // NEW: An array of string IDs for schools associated with the user.
                            // This comes directly from the backend (MongoDB's has_and_belongs_to_many association).
  schools?: School[];       // NEW: An optional array of fully populated School objects.
                            // This is typically available when the 'school_ids' association is populated
                            // by GraphQL resolvers or other data fetching logic.
}

