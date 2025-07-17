// src/graphql/queries/onboarding.ts
/**
 * @fileoverview Onboarding-related GraphQL Queries
 * @description Defines GraphQL queries specifically for fetching user onboarding status.
 * This query is used by the MainNavigator to determine if a user needs to complete
 * their onboarding flow.
 */
import { gql } from '@apollo/client';

export const GET_ONBOARDING_STATUS = gql`
  query GetUserOnboardingStatus($auth0_id: String!) {
    userByAuth0Id(auth0_id: $auth0_id) {
      _id
      auth0_id
      email
      onboardingStatus {
        completed
        createGrades
        uploadLearners
        sendInvites
        adminOnboardingCompleted
        parentOnboardingCompleted
        guestOnboardingCompleted
        lastUpdated
      }
    }
  }
`;