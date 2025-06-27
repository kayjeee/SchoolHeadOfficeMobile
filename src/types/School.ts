/**
 * @file School type definition
 * @description Defines the structure of School objects with branding properties
 * @author Kagiso
 * @version 1.0.0
 * @created 2025-06-21
 */

/**
 * Branding configuration for a school
 * @interface Branding
 * @property {string} primary_color - Primary brand color in hex format
 * @property {string} secondary_color - Secondary brand color in hex format
 * @property {'light' | 'dark'} theme - Preferred theme mode
 */
export interface Branding {
  primary_color: string;
  secondary_color: string;
  theme: 'light' | 'dark';
}

/**
 * School entity type
 * @interface School
 * @property {string} _id - Unique identifier for the school
 * @property {string} schoolName - Official name of the school
 * @property {Branding} branding - School's visual branding configuration
 * @property {string} [theme] - Optional direct color override (hex format)
 */
export interface School {
  _id: string;
  schoolName: string;
  branding: Branding;
  theme?: string;
}

/**
 * Simplified school object for navigation and UI purposes
 * @type SimplifiedSchool
 */
export type SimplifiedSchool = Pick<School, '_id' | 'SchoolName'>;

/**
 * Type guard for School objects
 * @function isSchool
 * @param {any} obj - Object to validate
 * @returns {obj is School}
 */
export function isSchool(obj: any): obj is School {
  return obj && 
    typeof obj === 'object' &&
    typeof obj._id === 'string' &&
    typeof obj.SchoolName === 'string' &&
    typeof obj.branding === 'object' &&
    typeof obj.branding.primary_color === 'string' &&
    typeof obj.branding.secondary_color === 'string' &&
    (obj.branding.theme === 'light' || obj.branding.theme === 'dark');
}

/**
 * Fallback theme for when school branding is unavailable
 * @constant DEFAULT_THEME
 */
export const DEFAULT_THEME = {
  primary_color: '#3b82f6', // Default blue
  secondary_color: '#ef4444', // Default red
  theme: 'light' as const,
};

/**
 * Gets the effective theme colors for a school
 * @function getSchoolTheme
 * @param {School | null | undefined} school - School object
 * @returns {Branding} Effective branding configuration
 */
export function getSchoolTheme(school: School | null | undefined): Branding {
  if (!school) return DEFAULT_THEME;
  
  return {
    primary_color: school.theme || school.branding.primary_color || DEFAULT_THEME.primary_color,
    secondary_color: school.branding.secondary_color || DEFAULT_THEME.secondary_color,
    theme: school.branding.theme || DEFAULT_THEME.theme,
  };
}