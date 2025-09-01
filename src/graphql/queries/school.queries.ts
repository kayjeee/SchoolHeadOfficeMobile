import { gql } from "@apollo/client";

export const GET_USER_SCHOOLS = gql`
  query GetUserSchools($auth0_id: String!) {
    userByAuth0Id(auth0_id: $auth0_id) {
      _id
      school_ids
      schools {
        _id
        schoolName
        adminUsers {
          id
          name
          email
          role
          addedAt
        }
        email        # Updated field name
        phone
        address
        logoUri      # Updated field name
        theme
        created_at
        updated_at
      }
    }
  }
`;
export const GET_SCHOOL_INVITES = gql`
  query GetSchoolInvites($schoolId: ID!) {
    school(id: $schoolId) {
      _id
      schoolName
      invites {
        id
        email
        role
        status
        invitedAt
      }
    }
  }
`;
