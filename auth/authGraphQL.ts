/**
 * ==================================================================================
 * AUTHENTICATION MODULE - GRAPHQL DEFINITIONS
 * ==================================================================================
 *
 * Centralized GraphQL queries and mutations for managing users and their associated
 * schools using Apollo Client. Now includes onboarding status management for 
 * tracking user progress through the setup process.
 *
 * @version 1.4.0 // Added onboarding status queries and mutations
 * @updated 2025-06-30
 */

import { gql } from '@apollo/client';
import { nasaLog } from './nasaLogger'; // NASA-style logger

nasaLog('INFO', 'AUTH_GRAPHQL', 'Defining GraphQL Queries and Mutations for Authentication Module', {
  queries: ['GET_USER_BY_AUTH0_ID', 'GET_USER_SCHOOLS', 'GET_ALL_USERS', 'GET_ONBOARDING_STATUS'],
  mutations: ['CREATE_USER', 'UPDATE_USER_ROLES', 'UPDATE_ONBOARDING_STATUS'],
  fields: ['_id', 'auth0_id', 'email', 'name', 'roles', 'school_ids', 'schools', 'onboardingStatus'],
});

// ----------------- MUTATIONS -----------------

export const CREATE_USER = gql`
  mutation CreateUser($data: CreateUserInput!) {
    createUser(data: $data) {
      _id
      auth0_id
      email
      name
      roles
      school_ids
      schools {
        _id
        schoolName
        email
        phone
        address
        logoUri
        theme
        created_at
        updated_at
      }
      onboardingStatus {
        createGrades
        uploadLearners
        sendInvites
        completed
      }
    }
  }
`;

export const UPDATE_USER_ROLES = gql`
  mutation UpdateUserRoles($auth0_id: String!, $roles: [String!]!) {
    updateUserRoles(auth0_id: $auth0_id, roles: $roles) {
      _id
      auth0_id
      email
      name
      roles
      school_ids
      schools {
        _id
        schoolName
        email
        phone
        address
        logoUri
        theme
        created_at
        updated_at
      }
      onboardingStatus {
        createGrades
        uploadLearners
        sendInvites
        completed
      }
    }
  }
`;

/**
 * Updates the onboarding status for a user, tracking progress through
 * the setup process including grade creation, learner upload, and invite sending.
 */
export const UPDATE_ONBOARDING_STATUS = gql`
  mutation UpdateOnboardingStatus($auth0_id: String!, $status: OnboardingStatusInput!) {
    updateOnboardingStatus(auth0_id: $auth0_id, status: $status) {
      _id
      auth0_id
      onboardingStatus {
        createGrades
        uploadLearners
        sendInvites
        completed
      }
    }
  }
`;

// ----------------- QUERIES -----------------

export const GET_USER_BY_AUTH0_ID = gql`
  query GetUserByAuth0Id($auth0_id: String!) {
    userByAuth0Id(auth0_id: $auth0_id) {
      _id
      auth0_id
      email
      name
      roles
      school_ids
      schools {
        _id
        schoolName
        email
        phone
        address
        logoUri
        theme
        created_at
        updated_at
      }
      onboardingStatus {
        createGrades
        uploadLearners
        sendInvites
        completed
      }
    }
  }
`;

export const GET_USER_SCHOOLS = gql`
  query GetUserSchools($userId: ID!) {
    user(id: $userId) {
      school_ids
      schools {
        _id
        schoolName
        email
        phone
        address
        logoUri
        theme
        created_at
        updated_at
      }
    }
  }
`;

export const GET_ALL_USERS = gql`
  query GetAllUsers {
    getUsers {
      _id
      auth0_id
      email
      name
      roles
      school_ids
      schools {
        _id
        schoolName
        email
        phone
        address
        logoUri
        theme
        created_at
        updated_at
      }
      onboardingStatus {
        createGrades
        uploadLearners
        sendInvites
        completed
      }
    }
  }
`;

/**
 * Retrieves the current onboarding status for a user to track their
 * progress through the setup workflow.
 */
export const GET_ONBOARDING_STATUS = gql`
  query GetOnboardingStatus($auth0_id: String!) {
    userByAuth0Id(auth0_id: $auth0_id) {
      _id
      auth0_id
      onboardingStatus {
        createGrades
        uploadLearners
        sendInvites
        completed
      }
    }
  }
`;

// ----------------- TYPESCRIPT INTERFACES -----------------

export interface School {
  _id: string;
  schoolName: string;
  email: string;
  phone: string;
  address: string;
  logoUri: string;
  theme: string;
  created_at: string;
  updated_at: string;
}

/**
 * Tracks user progress through the onboarding workflow
 */
export interface OnboardingStatus {
  createGrades: boolean;
  uploadLearners: boolean;
  sendInvites: boolean;
  completed: boolean;
}

/**
 * Input type for updating onboarding status
 */
export interface OnboardingStatusInput {
  createGrades?: boolean;
  uploadLearners?: boolean;
  sendInvites?: boolean;
  completed?: boolean;
}

export interface UserProfile {
  _id: string;
  auth0_id: string;
  email: string;
  name: string;
  roles: string[];
  school_ids: string[];
  schools: School[];
  onboardingStatus?: OnboardingStatus;
}

export interface CreateUserInput {
  auth0_id: string;
  email: string;
  name?: string;
}

export interface CreateUserVariables {
  data: CreateUserInput;
}

export interface UpdateUserRolesVariables {
  auth0_id: string;
  roles: string[];
}

export interface UpdateOnboardingStatusVariables {
  auth0_id: string;
  status: OnboardingStatusInput;
}

export interface GetUserByAuth0IdVariables {
  auth0_id: string;
}

export interface GetUserSchoolsVariables {
  userId: string;
}

export interface GetOnboardingStatusVariables {
  auth0_id: string;
}

export interface CreateUserResponse {
  createUser: UserProfile;
}

export interface UpdateUserRolesResponse {
  updateUserRoles: UserProfile;
}

export interface UpdateOnboardingStatusResponse {
  updateOnboardingStatus: {
    _id: string;
    auth0_id: string;
    onboardingStatus: OnboardingStatus;
  };
}

export interface GetUserByAuth0IdResponse {
  userByAuth0Id: UserProfile | null;
}

export interface GetUserSchoolsResponse {
  user: {
    school_ids: string[];
    schools: School[];
  };
}

export interface GetOnboardingStatusResponse {
  userByAuth0Id: {
    _id: string;
    auth0_id: string;
    onboardingStatus: OnboardingStatus;
  } | null;
}

export interface GetAllUsersResponse {
  getUsers: UserProfile[];
}

// ----------------- DEBUG LOGGING -----------------
console.log('🚀 AUTH_GRAPHQL: Onboarding status mutations and queries loaded', {
  newMutations: ['UPDATE_ONBOARDING_STATUS'],
  newQueries: ['GET_ONBOARDING_STATUS'],
  onboardingFields: ['createGrades', 'uploadLearners', 'sendInvites', 'completed'],
  timestamp: new Date().toISOString(),
});

// ----------------- FINAL LOG -----------------
nasaLog('INFO', 'AUTH_GRAPHQL', 'GraphQL authentication schema synced and exported with onboarding support', {
  mutationsCount: 3,
  queriesCount: 4,
  version: '1.4.0',
  model: 'User',
  newFeatures: ['onboarding_status_tracking', 'workflow_progress_management'],
});