import {parseLearner} from '../src/contracts/academic';
import {createAcademicApi} from '../src/services/academicApi';
import {parseSchool} from '../src/contracts/school';
import {createSchoolApi} from '../src/services/schoolApi';
import {schoolPrimaryColor} from '../src/theme/schoolTheme';
import {createJsonRequest} from '../src/services/jsonRequest';

describe('academic contracts', () => {
  it('serializes requests and surfaces response errors', async () => {
    const fetcher = jest.fn().mockResolvedValue({ok: false, status: 422, text: async () => '{"errors":["Invalid name"]}'});
    const request = createJsonRequest('https://example.org/api/v1/', fetcher);
    await expect(request('/schools', {method: 'POST', body: {schoolName: ''}})).rejects.toThrow('Invalid name');
    expect(fetcher).toHaveBeenCalledWith('https://example.org/api/v1/schools', expect.objectContaining({
      method: 'POST', body: '{"schoolName":""}',
    }));
  });
  it('normalizes legacy school theme values', () => {
    expect(schoolPrimaryColor('{"mode"=>"white","value"=>"#b8ebdbff"}', '#123456')).toBe('#b8ebdbff');
    expect(schoolPrimaryColor('invalid', '#123456')).toBe('#123456');
    expect(schoolPrimaryColor({value: '#059669'}, '#123456')).toBe('#059669');
  });
  it('maps school IDs and Rails profile fields', async () => {
    expect(parseSchool({_id: 's1', schoolName: 'School', schoolEmail: 'school@example.org'}))
      .toMatchObject({id: 's1', schoolName: 'School', schoolEmail: 'school@example.org'});
    const request = jest.fn().mockResolvedValue({success: true, school: {id: 's1', schoolName: 'School'}});
    await createSchoolApi(request).update('s1', {schoolName: 'School'});
    expect(request).toHaveBeenCalledWith('/schools/s1', {method: 'PATCH', body: {school: {schoolName: 'School'}}});
  });
  it('normalizes Rails numeric enums and camelCase fields', () => {
    expect(parseLearner({id: 'l1', firstName: 'Ada', lastName: 'M', status: 0, gender: 1, gradeId: 'g1'}))
      .toMatchObject({id: 'l1', firstName: 'Ada', lastName: 'M', status: 'active', gender: 'female', gradeId: 'g1'});
  });

  it('accepts snake_case and rejects unknown statuses', () => {
    expect(parseLearner({_id: 'l1', first_name: 'Ada', last_name: 'M', status: 'graduated'}).status).toBe('graduated');
    expect(() => parseLearner({id: 'l1', firstName: 'Ada', lastName: 'M', status: 99})).toThrow();
  });

  it('uses the Rails grade envelope and reports application errors', async () => {
    const request = jest.fn().mockResolvedValueOnce({success: true, grade: {id: 'g1', name: 'Grade 1', school_id: 's1'}})
      .mockResolvedValueOnce({success: false, errors: ['Name is required']});
    const api = createAcademicApi(request);
    await expect(api.createGrade('s1', {name: 'Grade 1'})).resolves.toMatchObject({id: 'g1'});
    expect(request).toHaveBeenCalledWith('/schools/s1/grades', {method: 'POST', body: {grade: {name: 'Grade 1'}}});
    await expect(api.createGrade('s1', {name: ''})).rejects.toThrow('Name is required');
  });
});
