import {parseSchool, SchoolDto, SchoolUpdate} from '../contracts/school';
import {ApiRequest} from './academicApi';

function schoolResponse(value: unknown): SchoolDto {
  if (!value || typeof value !== 'object') throw new Error('Invalid school response');
  const response = value as Record<string, unknown>;
  if (response.success === false) {
    throw new Error(String(response.message || response.error || 'School request failed'));
  }
  const data = response.data as Record<string, unknown> | undefined;
  return parseSchool(response.school ?? data?.school);
}

export function createSchoolApi(request: ApiRequest) {
  return {
    async get(id: string): Promise<SchoolDto> {
      return schoolResponse(await request(`/schools/${encodeURIComponent(id)}`));
    },
    async update(id: string, school: SchoolUpdate): Promise<SchoolDto> {
      return schoolResponse(await request(`/schools/${encodeURIComponent(id)}`, {
        method: 'PATCH', body: {school},
      }));
    },
  };
}
