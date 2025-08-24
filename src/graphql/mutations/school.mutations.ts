import gql from 'graphql-tag';

export const CREATE_SCHOOL_PROFILE = gql`
  mutation CreateSchoolProfile(
    $schoolName: String!
    $schoolEmail: String!
    $schoolPhone: String!
    $schoolAddress: String!
    $schoolLogoUri: String
  ) {
    createSchoolProfile(
      schoolName: $schoolName
      schoolEmail: $schoolEmail
      schoolPhone: $schoolPhone
      schoolAddress: $schoolAddress
      schoolLogoUri: $schoolLogoUri
    ) {
      id
      schoolName
      schoolEmail
      schoolLogoUri
    }
  }
`;

export const UPDATE_SCHOOL = gql`
  mutation UpdateSchool(
    $id: ID!
    $name: String
    $email: String
    $phone: String
    $address: String
    $logoUri: String
  ) {
    updateSchool(
      id: $id
      data: {
        name: $name
        email: $email
        phone: $phone
        address: $address
        logoUri: $logoUri
      }
    ) {
      _id
      schoolName
      email
      phone
      address
      logoUri
      theme
      createdAt
      updatedAt
    }
  }
`;
