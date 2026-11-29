import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateRoadmapWithAI } from "@/lib/ai";

const createSchema = z.object({
  targetRole: z.string().min(2),
  currentLevel: z.string().default("Intermediate"),
});

const toggleSchema = z.object({
  milestoneId: z.string().min(1),
  completed: z.boolean(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid roadmap parameters" }, { status: 400 });
    }

    let currentSkills = ["TypeScript", "React", "SQL"];
    try {
      const profile = await prisma.studentProfile.findUnique({ where: { userId: session.user.id } });
      if (profile?.skills.length) currentSkills = profile.skills;
    } catch {
      // Demo fallback
    }

    const generated = await generateRoadmapWithAI(
      parsed.data.targetRole,
      currentSkills,
      parsed.data.currentLevel
    );

    try {
      const created = await prisma.learningRoadmap.create({
        data: {
          userId: session.user.id,
          targetRole: generated.targetRole,
          currentLevel: parsed.data.currentLevel,
          estimatedWeeks: generated.estimatedWeeks,
          progress: 0,
          isDemoMode: generated.isDemoMode,
          milestones: {
            create: generated.milestones.map((m, idx) => ({
              weekNumber: m.weekNumber,
              title: m.title,
              description: m.description,
              skills: m.skills,
              resources: m.resources,
              completed: false,
              order: idx + 1,
            })),
          },
        },
        include: { milestones: { orderBy: { order: "asc" } } },
      });
      return NextResponse.json({ roadmap: created }, { status: 201 });
    } catch {
      return NextResponse.json(
        {
          roadmap: {
            id: `demo-roadmap-${Date.now()}`,
            targetRole: generated.targetRole,
            currentLevel: parsed.data.currentLevel,
            estimatedWeeks: generated.estimatedWeeks,
            progress: 0,
            isDemoMode: true,
            milestones: generated.milestones.map((m, idx) => ({
              id: `demo-m-${idx}`,
              ...m,
              completed: false,
              order: idx + 1,
            })),
          },
        },
        { status: 201 }
      );
    }
  } catch {
    return NextResponse.json({ error: "Failed to generate roadmap" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid milestone update" }, { status: 400 });
    }

    try {
      const milestone = await prisma.roadmapMilestone.update({
        where: { id: parsed.data.milestoneId },
        data: { completed: parsed.data.completed },
      });

      const all = await prisma.roadmapMilestone.findMany({
        where: { roadmapId: milestone.roadmapId },
      });
      const progress = Math.round((all.filter((m) => m.completed).length / Math.max(1, all.length)) * 100);

      await prisma.learningRoadmap.update({
        where: { id: milestone.roadmapId },
        data: { progress },
      });

      return NextResponse.json({ milestone, progress });
    } catch {
      return NextResponse.json({ milestone: parsed.data, isDemoMode: true });
    }
  } catch {
    return NextResponse.json({ error: "Failed to update milestone" }, { status: 500 });
  }
}
