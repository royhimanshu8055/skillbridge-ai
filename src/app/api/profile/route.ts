import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";

const profileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  email: z.string().email().optional(),
  image: z.string().max(500_000).nullable().optional(),
  headline: z.string().max(120).optional(),
  workStatus: z.string().max(40).optional(),
  companyName: z.string().max(120).optional(),
  companyRole: z.string().max(120).optional(),
  experienceLevel: z.string().max(40).optional(),
  noticePeriod: z.string().max(40).optional(),
  phone: z.string().optional(),
  location: z.string().optional(),
  bio: z.string().optional(),
  skills: z.array(z.string()),
  targetRoles: z.array(z.string()),
  githubUrl: z.string().optional(),
  linkedinUrl: z.string().optional(),
  portfolioUrl: z.string().optional(),
  coverImage: z.string().max(1_500_000).nullable().optional(),
  cvFileName: z.string().max(255).nullable().optional(),
  cvData: z.string().max(4_000_000).nullable().optional(),
});

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile data" },
        { status: 400 }
      );
    }

    const { name, email, image, ...profileFields } = parsed.data;
    const fieldsFilled = [
      name || session.user.name,
      email || session.user.email,
      image ? "ok" : "",
      profileFields.headline,
      profileFields.experienceLevel,
      profileFields.noticePeriod,
      profileFields.phone,
      profileFields.location,
      profileFields.bio,
      profileFields.githubUrl,
      profileFields.linkedinUrl,
      profileFields.portfolioUrl,
      profileFields.coverImage ? "ok" : "",
      profileFields.cvFileName ? "ok" : "",
      profileFields.skills.length > 0 ? "ok" : "",
      profileFields.targetRoles.length > 0 ? "ok" : "",
    ].filter(Boolean).length;
    const profileCompletion = Math.min(100, Math.round((fieldsFilled / 16) * 100));

    if (!(await isDatabaseAvailable())) {
      return NextResponse.json(
        { error: "Database is offline. Start PostgreSQL to save changes permanently." },
        { status: 503 }
      );
    }

    const normalizedEmail = email?.toLowerCase().trim();

    // Find user by session ID or email; if they signed up during Demo Mode, ensure their User row exists in DB
    let dbUser =
      (await prisma.user.findUnique({ where: { id: session.user.id } })) ??
      (await prisma.user.findUnique({ where: { email: session.user.email.toLowerCase() } }));

    if (!dbUser) {
      dbUser = await prisma.user.create({
        data: {
          name: (name || session.user.name).trim(),
          email: (normalizedEmail || session.user.email).toLowerCase(),
          role: session.user.role || "STUDENT",
          image: image ?? null,
        },
      });
    } else {
      const canUpdateLoginEmail =
        normalizedEmail &&
        normalizedEmail !== dbUser.email.toLowerCase() &&
        dbUser.id === session.user.id;

      if (canUpdateLoginEmail) {
        const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (existing && existing.id !== dbUser.id) {
          return NextResponse.json(
            { error: "That email is already registered to another account." },
            { status: 409 }
          );
        }
      }

      dbUser = await prisma.user.update({
        where: { id: dbUser.id },
        data: {
          ...(name ? { name: name.trim() } : {}),
          ...(canUpdateLoginEmail ? { email: normalizedEmail } : {}),
          ...(image !== undefined ? { image } : {}),
        },
      });
    }

    const updatedProfile = await prisma.studentProfile.upsert({
      where: { userId: dbUser.id },
      update: { ...profileFields, profileCompletion },
      create: { userId: dbUser.id, ...profileFields, profileCompletion },
    });

    return NextResponse.json({
      profile: updatedProfile,
      user: { name: dbUser.name, email: dbUser.email, image: dbUser.image },
      isDemoMode: false,
    });
  } catch (err) {
    console.error("Profile save error:", err);
    const message = err instanceof Error ? err.message : "Unknown database error";
    return NextResponse.json(
      { error: `Could not save profile: ${message}` },
      { status: 500 }
    );
  }
}
