import gql from 'graphql-tag';

export const CREATE_SCHOOL_PROFILE = gql`
  mutation CreateSchoolProfile(
    $schoolName: String!
    $schoolEmail: String!
    $schoolPhone: String!
    $schoolAddress: String!
    $schoolLogoUri: String
    $adminUsers: [AdminUserInput!]
  ) {
    createSchool(
      input: {
        schoolName: $schoolName
        email: $schoolEmail
        phone: $schoolPhone
        address: $schoolAddress
        logoUri: $schoolLogoUri
        adminUsers: $adminUsers
      }
    ) {
      _id
      schoolName
      email
      phone
      address
      logoUri
      theme
      adminUsers {
        id
        name
        email
        role
        addedAt
      }
      created_at
      updated_at
    }
  }
`;

export const UPDATE_SCHOOL = gql`
  mutation UpdateSchool(
    $id: ID!
    $schoolName: String
    $email: String
    $phone: String
    $address: String
    $logoUri: String
    $theme: String
    $adminUsers: [AdminUserInput!]
  ) {
    updateSchool(
      id: $id
      data: {
        schoolName: $schoolName
        email: $email
        phone: $phone
        address: $address
        logoUri: $logoUri
        theme: $theme
        adminUsers: $adminUsers
      }
    ) {
      _id
      schoolName
      email
      phone
      address
      logoUri
      theme
      adminUsers {
        id
        name
        email
        role
        addedAt
      }
      created_at
      updated_at
    }
  }
`;
