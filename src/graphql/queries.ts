// src/graphql/queries.ts
import { gql } from '@apollo/client';


export const GET_USER_BY_AUTH0_ID = gql`
  query GetUserByAuth0Id($auth0_id: String!) {
    userByAuth0Id(auth0_id: $auth0_id) { # Renamed to userByAuth0Id as per schema
      _id
      auth0_id
      email
      name
      roles
      school_ids
      schools {
        _id
        schoolName # <--- CHANGE 'name' to 'schoolName'
        # REMOVE 'theme' and 'branding' as they don't exist in backend School type
      }
    }
  }
`;


export const GET_SCHOOL_BY_ID = gql`
  query GetSchoolsById($ids: [ID!]!) {
    getSchoolsById(ids: $ids) {
      _id
      schoolName
      theme             
    
    }
  }
`;
