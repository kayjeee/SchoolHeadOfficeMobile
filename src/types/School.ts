/**
 * @file src/types/School.ts
 * @description Defines the structure of School objects and related types
 * @author Kagiso
 * @version 1.2.0
 * @updated 2025-08-23
 */

// ==================== SCHOOL FORM TYPES ====================

/**
 * Represents the data submitted in the school profile form.
 */
export interface SchoolProfileFormData {
  schoolName: string;
  schoolEmail: string;
  schoolPhone: string;
  schoolAddress: string;
}

// ==================== BRANDING & THEME TYPES ====================

/**
 * Branding configuration for a school
 */
export interface Branding {
  primary_color: string;
  secondary_color: string;
  theme: 'light' | 'dark';
}

/**
 * School theme configuration (alternative to branding for simpler use cases)
 */
export interface SchoolTheme {
  primaryColor: string;
  secondaryColor: string;
}

// ==================== CORE SCHOOL TYPES ====================

/**
 * Complete school entity type as stored in the database
 */
export interface School {
  /** Unique identifier for the school */
  _id: string;
  
  /** School name */
  schoolName: string;
  
  /** School contact email */
  email?: string;
  
  /** School contact phone number */
  phone?: string;
  
  /** School physical address */
  address?: string;
  
  /** Optional URL/URI to the school's logo */
  logoUri?: string;
  
  /** Optional theme configuration */
  theme?: string;
  
  /** Timestamp of creation */
  created_at?: string;
  
  /** Timestamp of last update */
  updated_at?: string;
}

/**
 * School entity for GraphQL operations (uses 'id' instead of '_id')
 */
export interface SchoolGraphQL {
  /** Unique identifier for the school (GraphQL convention) */
  id: string;
  
  /** School name */
  schoolName: string;
  
  /** School contact email */
  email?: string;
  
  /** School contact phone number */
  phone?: string;
  
  /** School physical address */
  address?: string;
  
  /** Optional URL/URI to the school's logo */
  logoUri?: string;
  
  /** Optional theme configuration */
  theme?: string;
  
  /** Timestamp of creation */
  created_at?: string;
  
  /** Timestamp of last update */
  updated_at?: string;
}

/**
 * Simplified school object for navigation, lists, and UI purposes
 */
export type SimplifiedSchool = Pick<School, '_id' | 'schoolName'>;

/**
 * Simplified school object for GraphQL operations
 */
export type SimplifiedSchoolGraphQL = Pick<SchoolGraphQL, 'id' | 'schoolName'>;

// ==================== UPDATE & INPUT TYPES ====================

/**
 * Input type for updating school information
 */
export interface SchoolUpdateInput {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  logoUri?: string;
}

/**
 * GraphQL input type for updating school information
 */
export interface SchoolUpdateInputGraphQL {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  logoUri?: string;
}

/**
 * Input type for creating a new school
 */
export interface SchoolCreateInput {
  schoolName: string;
  email?: string;
  phone?: string;
  address?: string;
  logoUri?: string;
  theme?: string;
}

// ==================== TYPE GUARDS ====================

/**
 * Type guard for School objects (MongoDB format with _id)
 */
export function isSchool(obj: any): obj is School {
  return obj && 
    typeof obj === 'object' &&
    typeof obj._id === 'string' &&
    typeof obj.schoolName === 'string';
}

/**
 * Type guard for SchoolGraphQL objects (GraphQL format with id)
 */
export function isSchoolGraphQL(obj: any): obj is SchoolGraphQL {
  return obj && 
    typeof obj === 'object' &&
    typeof obj.id === 'string' &&
    typeof obj.schoolName === 'string';
}

// ==================== UTILITY FUNCTIONS & CONSTANTS ====================

/**
 * Default theme for when school theme is unavailable
 */
export const DEFAULT_THEME = 'light';

/**
 * Gets the effective theme for a school
 */
export function getSchoolTheme(school: School | SchoolGraphQL | null | undefined): string {
  if (!school || !school.theme) return DEFAULT_THEME;
  return school.theme;
}

/**
 * Converts MongoDB School format to GraphQL format
 */
export function schoolToGraphQL(school: School): SchoolGraphQL {
  const { _id, ...rest } = school;
  return {
    id: _id,
    ...rest,
  };
}

/**
 * Converts GraphQL School format to MongoDB format
 */
export function schoolFromGraphQL(school: SchoolGraphQL): School {
  const { id, ...rest } = school;
  return {
    _id: id,
    ...rest,
  };
}

/**
 * Validates school profile form data
 */
export function validateSchoolProfileForm(data: SchoolProfileFormData): boolean {
  return !!(
    data.schoolName?.trim() &&
    data.schoolEmail?.trim() &&
    data.schoolPhone?.trim() &&
    data.schoolAddress?.trim()
  );
}