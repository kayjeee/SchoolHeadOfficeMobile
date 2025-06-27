/**
 * ==================================================================================
 * AUTHENTICATION MODULE - GRAPHQL DEFINITIONS
 * ==================================================================================
 *
 * Centralized GraphQL queries and mutations for managing users and their associated
 * schools using Apollo Client.
 *
 * @version 1.3.0 // Synced with updated User model using school_ids and populated schools
 * @updated 2025-06-27
 */

import { gql } from '@apollo/client';
import { nasaLog } from './nasaLogger'; // NASA-style logger

nasaLog('INFO', 'AUTH_GRAPHQL', 'Defining GraphQL Queries and Mutations for Authentication Module', {
  queries: ['GET_USER_BY_AUTH0_ID', 'GET_USER_SCHOOLS', 'GET_ALL_USERS'],
  mutations: ['CREATE_USER', 'UPDATE_USER_ROLES'],
  fields: ['_id', 'auth0_id', 'email', 'name', 'roles', 'school_ids', 'schools'],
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
        createdAt
        updatedAt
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
        createdAt
        updatedAt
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
        createdAt
        updatedAt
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
        createdAt
        updatedAt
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
        createdAt
        updatedAt
      }
    }
  }
`;

// ----------------- TYPESCRIPT INTERFACES -----------------

export interface School {
  _id: string;
  schoolName: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  _id: string;
  auth0_id: string;
  email: string;
  name: string;
  roles: string[];
  school_ids: string[];
  schools: School[];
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

export interface GetUserByAuth0IdVariables {
  auth0_id: string;
}

export interface GetUserSchoolsVariables {
  userId: string;
}

export interface CreateUserResponse {
  createUser: UserProfile;
}

export interface UpdateUserRolesResponse {
  updateUserRoles: UserProfile;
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

export interface GetAllUsersResponse {
  getUsers: UserProfile[];
}

// ----------------- FINAL LOG -----------------
nasaLog('INFO', 'AUTH_GRAPHQL', 'GraphQL authentication schema synced and exported', {
  mutationsCount: 2,
  queriesCount: 3,
  version: '1.3.0',
  model: 'User',
});
