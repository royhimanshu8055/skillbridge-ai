import type { Role } from "@prisma/client";

export interface DemoUserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  collegeId: string | null;
}

const globalForDemo = globalThis as unknown as {
  demoUsers: Map<string, DemoUserRecord> | undefined;
};

export const demoUsersStore: Map<string, DemoUserRecord> =
  globalForDemo.demoUsers ?? new Map<string, DemoUserRecord>();

if (!globalForDemo.demoUsers) {
  globalForDemo.demoUsers = demoUsersStore;
}
