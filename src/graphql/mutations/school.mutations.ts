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
    $schoolName: String
    $email: String
    $phone: String
    $address: String
    $logoUri: String
    $theme: String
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
      }
    ) {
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
`;