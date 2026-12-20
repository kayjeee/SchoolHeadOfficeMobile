import {GradeDto, LearnerDto, OnboardingStatusDto, parseLearner} from '../contracts/academic';

/** The application supplies its existing HTTP transport. */
export type ApiRequest = (path: string, options?: {
  method?: 'GET' | 'POST' | 'PATCH';
  body?: unknown;
}) => Promise<unknown>;

type Envelope = Record<string, unknown>;

function result(value: unknown): Envelope {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Invalid API response');
  }
  const response = value as Envelope;
  if (response.success === false || response.status === 'error') {
    const errors = Array.isArray(response.errors) ? response.errors.join(', ') : undefined;
    throw new Error(String(response.message || response.error || errors || 'Request failed'));
  }
  return response;
}

const segment = (value: string) => encodeURIComponent(value);

/** Business operations for the Rails API. Responses are checked at the boundary. */
export function createAcademicApi(request: ApiRequest) {
  return {
    async listGrades(schoolId: string): Promise<GradeDto[]> {
      const response = result(await request(`/schools/${segment(schoolId)}/grades`));
      if (!Array.isArray(response.grades)) throw new Error('Invalid grades response');
      return response.grades as GradeDto[];
    },
    async createGrade(schoolId: string, grade: {name: string; level?: number; description?: string; order?: number}): Promise<GradeDto> {
      const response = result(await request(`/schools/${segment(schoolId)}/grades`, {
        method: 'POST', body: {grade},
      }));
      if (!response.grade || typeof response.grade !== 'object') throw new Error('Invalid grade response');
      return response.grade as GradeDto;
    },
    async listLearners(schoolId: string, page = 1): Promise<{learners: LearnerDto[]; pagination?: Record<string, unknown>}> {
      const response = result(await request(`/learners?school_id=${segment(schoolId)}&page=${page}`));
      if (!Array.isArray(response.data)) throw new Error('Invalid learners response');
      const pagination = response.pagination;
      return {
        learners: response.data.map(parseLearner),
        pagination: pagination && typeof pagination === 'object' && !Array.isArray(pagination)
          ? pagination as Record<string, unknown> : undefined,
      };
    },
    async onboardingStatus(auth0Id: string): Promise<OnboardingStatusDto> {
      const response = result(await request(`/users/onboarding_status?auth0_id=${segment(auth0Id)}`));
      if (!response.data || typeof response.data !== 'object') throw new Error('Invalid onboarding response');
      return response.data as OnboardingStatusDto;
    },
    async completeStep(userId: string, stepName: string, metadata: Record<string, unknown> = {}): Promise<OnboardingStatusDto> {
      const response = result(await request(`/users/${segment(userId)}/onboarding_status/complete_step`, {
        method: 'POST', body: {step_name: stepName, metadata},
      }));
      if (!response.data || typeof response.data !== 'object') throw new Error('Invalid onboarding response');
      return response.data as OnboardingStatusDto;
    },
  };
}
