/**
 * ==================================================================================
 * AUTHENTICATION MODULE - GRAPHQL DEFINITIONS
 * ==================================================================================
 *
 * This file centralizes all GraphQL queries and mutations related to user and school
 * management within the authentication context. Using `gql` from Apollo Client,
 * it defines the API contract with the backend GraphQL server.
 *
 * @author Kagiso
 * @version 1.0.0 // Extracted from AuthContext.tsx
 * @created 2025-06-21
 */

import { gql } from '@apollo/client';
import { nasaLog } from './nasaLogger'; // Import NASA-style logger

nasaLog('INFO', 'AUTH_GRAPHQL', 'Defining GraphQL Queries and Mutations for Authentication Module', {
  queries: ['GET_USER_BY_AUTH0_ID', 'GET_USER_SCHOOLS'],
  mutations: ['CREATE_USER', 'UPDATE_USER_ROLES'],
  schemaFieldsOverview: ['_id', 'auth0_id', 'email', 'name', 'roles', 'schools'],
});

/**
 * GraphQL Query to fetch a user by their Auth0 ID.
 * This query is designed to retrieve the full user profile from the backend,
 * including their associated schools. The schools data is crucial for
 * determining application-level roles based on business logic.
 */
export const GET_USER_BY_AUTH0_ID = gql`
  query GetUserByAuth0Id($auth0_id: String!) {
    userByAuth0Id(auth0_id: $auth0_id) {
      _id
      auth0_id
      email
      name
      roles
      schools {
        _id
        name
      }
    }
  }
`;

/**
 * GraphQL Mutation to create a new user in the backend database.
 * This mutation is invoked when a new user logs in via Auth0 for the first time
 * and their profile does not yet exist in the CRM backend. It returns the newly
 * created user's full profile, including default roles and any associated schools.
 */
export const CREATE_USER = gql`
  mutation CreateUser($auth0_id: String!, $email: String!, $name: String!) {
    createUser(data: { auth0_id: $auth0_id, email: $email, name: $name }) {
      _id
      auth0_id
      email
      name
      roles
      schools { # Ensure schools are returned even on creation to maintain consistency
        _id
        name
      }
    }
  }
`;

/**
 * GraphQL Mutation to update a user's roles in the backend database.
 * This mutation is used to persist the combined application-level roles
 * (derived from business logic, e.g., school associations) and Auth0 RBAC roles.
 * It's crucial for maintaining synchronized user permissions.
 */
export const UPDATE_USER_ROLES = gql`
  mutation UpdateUserRoles($auth0_id: String!, $roles: [String!]!) {
    updateUserRoles(auth0_id: $auth0_id, roles: $roles) {
      _id
      roles
    }
  }
`;

/**
 * GraphQL Query to fetch all schools associated with a specific user.
 * This query is used specifically by the `determineAppRoles` function
 * to fetch the necessary data for role assignment, aligning with the
 * explicit request for this logic.
 *
 * Note: This query might be redundant if the `GET_USER_BY_AUTH0_ID`
 * query already fetches user schools. Consider optimizing to avoid
 * duplicate network requests if performance is critical.
 */
export const GET_USER_SCHOOLS = gql`
  query GetUserSchools($auth0Id: String!) {
    userSchools(auth0_id: $auth0Id) {
      _id
      name
    }
  }
`;
