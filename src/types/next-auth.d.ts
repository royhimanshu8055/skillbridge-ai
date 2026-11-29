import type { Role } from "@prisma/client";
import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: Role;
      collegeId: string | null;
      image?: string | null;
    };
  }

  interface User {
    role?: Role;
    collegeId?: string | null;
  }
}
