import { faker } from "@faker-js/faker";
import { User } from '../../src/types/User';

export const userFactory = (overrides: Partial<User> = {}): User => ({
  id: faker.string.uuid(),
  name: faker.person.fullName(),
  email: faker.internet.email(),
  roles: [faker.helpers.arrayElement(["Admin", "Parent", "Guest"])],
  created_at: faker.date.past(),
  updated_at: faker.date.recent(),
  ...overrides, // allow overriding in tests
});
