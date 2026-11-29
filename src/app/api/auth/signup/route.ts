import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { demoUsersStore } from "@/lib/demo-store";
import { verifyAndConsumeEmailOtp } from "@/lib/otp-store";

const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  otp: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit verification OTP"),
  role: z.enum(["STUDENT", "OFFICER"]).default("STUDENT"),
  branch: z.string().optional(),
  graduationYear: z.coerce.number().int().min(2024).max(2032).optional(),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase().trim();
  const isOtpValid = await verifyAndConsumeEmailOtp(email, parsed.data.otp);
  if (!isOtpValid) {
    return NextResponse.json(
      { error: "Invalid or expired verification OTP. Please request a new code." },
      { status: 400 }
    );
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name.trim(),
        email,
        passwordHash,
        role: parsed.data.role,
        ...(parsed.data.role === "STUDENT"
          ? {
              studentProfile: {
                create: {
                  branch: parsed.data.branch || "CSE",
                  graduationYear: parsed.data.graduationYear || 2026,
                  skills: [],
                  targetRoles: [],
                  experienceLevel: "",
                  noticePeriod: "",
                  profileCompletion: 15,
                  careerReadinessScore: 20,
                },
              },
            }
          : {}),
      },
      select: { id: true, name: true, email: true, role: true },
    });

    return NextResponse.json({ user, isDemoMode: false }, { status: 201 });
  } catch (err) {
    console.warn("PostgreSQL unavailable during signup, using in-memory Demo Mode:", err);

    if (demoUsersStore.has(email)) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const demoUser = {
      id: `demo-user-${Date.now()}`,
      name: parsed.data.name.trim(),
      email,
      passwordHash,
      role: parsed.data.role,
      collegeId: null,
    };
    demoUsersStore.set(email, demoUser);

    return NextResponse.json(
      {
        user: {
          id: demoUser.id,
          name: demoUser.name,
          email: demoUser.email,
          role: demoUser.role,
        },
        isDemoMode: true,
      },
      { status: 201 }
    );
  }
}
