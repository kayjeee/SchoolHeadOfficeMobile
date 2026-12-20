export interface SchoolDto {
  id: string;
  schoolName: string;
  schoolEmail?: string | null;
  logo?: string | null;
  line1?: string | null;
  line2?: string | null;
  city?: string | null;
  province?: string | null;
  country?: string | null;
  postalCode?: string | null;
  theme?: string | null;
}

export type SchoolUpdate = Partial<Omit<SchoolDto, 'id'>>;

/** Rails may serialize Mongoid's identifier as either id or _id. */
export function parseSchool(value: unknown): SchoolDto {
  if (!value || typeof value !== 'object') throw new Error('Invalid school response');
  const row = value as Record<string, unknown>;
  const id = row.id ?? row._id;
  if (typeof id !== 'string' || !id || typeof row.schoolName !== 'string') {
    throw new Error('Invalid school response');
  }
  const optional = (key: string) => {
    const field = row[key];
    return typeof field === 'string' || field === null ? field : undefined;
  };
  return {
    id, schoolName: row.schoolName, schoolEmail: optional('schoolEmail'),
    logo: optional('logo'), line1: optional('line1'), line2: optional('line2'),
    city: optional('city'), province: optional('province'), country: optional('country'),
    postalCode: optional('postalCode'), theme: optional('theme'),
  };
}
