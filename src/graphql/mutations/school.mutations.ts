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
    $invites: [InviteInput!]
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
        invites: $invites
        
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
        invites {
        id
        email
        role
        status
        invitedAt
      }
      created_at
      updated_at
    }
  }
`;
export const INVITE_STAFF = gql`
  mutation InviteStaff($schoolId: ID!, $invites: [StaffInviteInput!]!) {
    inviteStaff(schoolId: $schoolId, invites: $invites) {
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
export const ADD_INVITE_TO_SCHOOL = gql`
  mutation AddInviteToSchool($schoolId: ID!, $inviteData: InviteInput!) {
    addInviteToSchool(schoolId: $schoolId, inviteData: $inviteData) {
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

export const UPDATE_INVITE_STATUS = gql`
  mutation UpdateInviteStatus($schoolId: ID!, $inviteId: String!, $status: String!) {
    updateInviteStatus(schoolId: $schoolId, inviteId: $inviteId, status: $status) {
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

export const REMOVE_INVITE_FROM_SCHOOL = gql`
  mutation RemoveInviteFromSchool($schoolId: ID!, $inviteId: String!) {
    removeInviteFromSchool(schoolId: $schoolId, inviteId: $inviteId) {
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
