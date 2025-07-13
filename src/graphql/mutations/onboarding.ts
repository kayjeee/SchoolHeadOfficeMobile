/**
 * @fileoverview Onboarding-related GraphQL Mutations
 * @description Defines GraphQL mutations specifically for completing user onboarding status.
 * This query is used by the MainNavigator to determine if a user has completed
 * their onboarding flow.
 */
import { gql } from '@apollo/client';

export const MARK_ONBOARDING_COMPLETE = gql`
  mutation UpdateUserOnboardingStatus(
    $auth0_id: String!
    $onboardingStatusInput: OnboardingStatusInput!
  ) {
    updateUserOnboardingStatus(
      auth0_id: $auth0_id
      onboardingUpdates: $onboardingStatusInput
    ) {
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