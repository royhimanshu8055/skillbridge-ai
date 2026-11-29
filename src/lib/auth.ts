import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { demoUsersStore } from "@/lib/demo-store";
import { verifyAndConsumeEmailOtp } from "@/lib/otp-store";
import type { Role } from "@prisma/client";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).optional(),
  otp: z.string().regex(/^\d{6}$/).optional(),
});

const DEMO_FALLBACK_USERS: Record<
  string,
  { id: string; name: string; email: string; role: Role; collegeId: string | null }
> = {
  "aarav.sharma@nitb.edu.in": {
    id: "demo-student-1",
    name: "Aarav Sharma",
    email: "aarav.sharma@nitb.edu.in",
    role: "STUDENT",
    collegeId: "demo-college-nitb",
  },
  "officer@nitb.edu.in": {
    id: "demo-officer-1",
    name: "Dr. Meera Krishnan",
    email: "officer@nitb.edu.in",
    role: "OFFICER",
    collegeId: "demo-college-nitb",
  },
  "admin@skillbridge.ai": {
    id: "demo-admin-1",
    name: "Vikramaditya Rao",
    email: "admin@skillbridge.ai",
    role: "ADMIN",
    collegeId: null,
  },
};

const providers = [
  Credentials({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
      otp: { label: "OTP", type: "text" },
    },
    async authorize(credentials) {
      const parsed = loginSchema.safeParse(credentials);
      if (!parsed.success) return null;

      const email = parsed.data.email.toLowerCase().trim();
      const password = parsed.data.password;
      const otp = parsed.data.otp;

      if (!password && !otp) return null;

      if (otp) {
        const validOtp = await verifyAndConsumeEmailOtp(`login:${email}`, otp);
        if (!validOtp) return null;

        try {
          const user = await prisma.user.findUnique({
            where: { email },
            select: { id: true, name: true, email: true, role: true, isActive: true, collegeId: true, image: true },
          });
          if (!user || !user.isActive) return null;
          return user;
        } catch {
          const registeredDemo = demoUsersStore.get(email);
          if (registeredDemo) {
            return {
              id: registeredDemo.id,
              name: registeredDemo.name,
              email: registeredDemo.email,
              role: registeredDemo.role,
              collegeId: registeredDemo.collegeId,
            };
          }
          return null;
        }
      }

      try {
        const user = await prisma.user.findUnique({
          where: { email },
          select: {
            id: true,
            name: true,
            email: true,
            passwordHash: true,
            role: true,
            isActive: true,
            collegeId: true,
            image: true,
          },
        });

        if (!user || !user.passwordHash || !user.isActive || !password) return null;

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          collegeId: user.collegeId,
          image: user.image,
        };
      } catch {
        // Graceful fallback for seeded demo accounts and newly signed-up demo users when PostgreSQL is offline
        const demoUser = DEMO_FALLBACK_USERS[email];
        if (demoUser && password === "Password@123") {
          return demoUser;
        }
        const registeredDemo = demoUsersStore.get(email);
        if (registeredDemo && password) {
          const valid = await bcrypt.compare(password, registeredDemo.passwordHash);
          if (valid) {
            return {
              id: registeredDemo.id,
              name: registeredDemo.name,
              email: registeredDemo.email,
              role: registeredDemo.role,
              collegeId: registeredDemo.collegeId,
            };
          }
        }
        return null;
      }
    },
  }),
  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? [
        Google({
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        }),
      ]
    : []),
];

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        try {
          const existing = await prisma.user.findUnique({
            where: { email: user.email.toLowerCase() },
          });
          if (!existing) {
            await prisma.user.create({
              data: {
                name: user.name || "Student User",
                email: user.email.toLowerCase(),
                image: user.image,
                role: "STUDENT",
                studentProfile: {
                  create: {
                    skills: ["JavaScript", "React", "SQL"],
                    targetRoles: ["Software Engineer"],
                  },
                },
              },
            });
          }
        } catch {
          // Allow sign-in in demo mode
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: Role }).role ?? "STUDENT";
        token.collegeId = (user as { collegeId?: string | null }).collegeId ?? null;
      }
      if (typeof token.picture === "string" && token.picture.length > 512) {
        delete token.picture;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? "";
        session.user.role = (token.role as Role) ?? "STUDENT";
        session.user.collegeId = (token.collegeId as string | null) ?? null;
      }
      return session;
    },
  },
});
