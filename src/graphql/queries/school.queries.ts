import { gql } from "@apollo/client";

export const GET_USER_SCHOOLS = gql`
  query GetUserSchools($auth0_id: String!) {
    userByAuth0Id(auth0_id: $auth0_id) {
      _id
      school_ids
      schools {
        _id
        schoolName
        email
        phone
        address
        logoUri
        theme
        created_at  # ← Change from createdAt
        updated_at  # ← Change from updatedAt
      }
    }
  }
`;