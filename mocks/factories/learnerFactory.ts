import { faker } from "@faker-js/faker";

export const learnerFactory = (overrides: Partial<any> = {}) => ({
  id: faker.string.uuid(),
  name: faker.person.fullName(),
  grade: faker.number.int({ min: 1, max: 12 }),
  parentEmail: faker.internet.email(),
  parentPhone: faker.phone.number(),
  ...overrides,
});
