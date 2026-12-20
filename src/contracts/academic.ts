/** Values returned by the Rails learner serializer. */
export type LearnerStatus = 'active' | 'inactive' | 'graduated';
export type LearnerGender = 'male' | 'female' | 'other';

export interface LearnerDto {
  id: string;
  firstName: string;
  lastName: string;
  accessionNumber?: string | null;
  gradeId?: string | null;
  schoolId?: string | null;
  status: LearnerStatus;
  gender?: LearnerGender;
}

const statuses: LearnerStatus[] = ['active', 'inactive', 'graduated'];
const genders: LearnerGender[] = ['male', 'female', 'other'];

function enumValue<T extends string>(value: unknown, values: T[]): T | undefined {
  if (typeof value === 'number' && Number.isInteger(value)) return values[value];
  if (typeof value === 'string') {
    return values.find(item => item === value.toLowerCase());
  }
  return undefined;
}

function optionalString(value: unknown): string | null | undefined {
  return typeof value === 'string' || value === null ? value : undefined;
}

/** Normalize the Rails frontend representation and older snake_case responses. */
export function parseLearner(value: unknown): LearnerDto {
  if (!value || typeof value !== 'object') throw new Error('Invalid learner response');
  const row = value as Record<string, unknown>;
  const id = optionalString(row.id ?? row._id);
  const firstName = optionalString(row.firstName ?? row.first_name);
  const lastName = optionalString(row.lastName ?? row.last_name);
  const status = enumValue(row.status, statuses);
  if (!id || !firstName || !lastName || !status) throw new Error('Invalid learner response');
  return {
    id, firstName, lastName, status,
    gender: enumValue(row.gender, genders),
    accessionNumber: optionalString(row.accessionNumber ?? row.accession_number),
    gradeId: optionalString(row.gradeId ?? row.grade_id),
    schoolId: optionalString(row.schoolId ?? row.school_id),
  };
}

export interface GradeDto {
  id: string;
  name: string;
  school_id: string;
  level?: number;
  description?: string | null;
  order?: number;
}

export interface OnboardingStatusDto {
  current_step?: string | null;
  completed_steps?: string[];
  skipped_steps?: Array<string | { step: string; reason?: string; skipped_at?: string }>;
  completion_percentage?: number;
  onboarding_completed?: boolean;
  admin_onboarding_completed?: boolean;
  parent_onboarding_completed?: boolean;
  guest_onboarding_completed?: boolean;
}
