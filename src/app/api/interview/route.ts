import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import {
  chatWithChotaDonAI,
  conductInterviewTurnWithAI,
  extractSkillsFromText,
  generateInterviewQuestionsWithAI,
  generateResumeMockTestWithAI,
} from "@/lib/ai";

const startSchema = z.object({
  action: z.literal("start"),
  roleTitle: z.string().min(2),
  mode: z.enum(["TECHNICAL", "BEHAVIORAL", "SYSTEM_DESIGN"]),
  difficulty: z.string().default("Medium"),
});

const turnSchema = z.object({
  action: z.literal("turn"),
  sessionId: z.string().optional(),
  roleTitle: z.string().min(2).optional(),
  mode: z.enum(["TECHNICAL", "BEHAVIORAL", "SYSTEM_DESIGN"]).default("TECHNICAL"),
  difficulty: z.string().default("Medium"),
  history: z.array(
    z.object({
      role: z.enum(["interviewer", "candidate"]),
      content: z.string(),
    })
  ),
  finishNow: z.boolean().optional(),
  language: z.enum(["hi", "en"]).optional(),
});

const chatSchema = z.object({
  action: z.literal("chat"),
  history: z.array(
    z.object({
      role: z.enum(["interviewer", "candidate"]),
      content: z.string(),
    })
  ),
  language: z.enum(["hi", "en"]).optional(),
});

async function loadUserResumeContext(sessionUserId: string, sessionEmail?: string | null) {
  let cvFileName: string | null = null;
  let skills: string[] = [];
  let projects: string[] = [];
  let experience: string[] = [];
  let roleTitle = "Software Engineer";

  if (!(await isDatabaseAvailable())) {
    return { cvFileName, skills, projects, experience, roleTitle, effectiveUserId: sessionUserId };
  }

  let effectiveUserId = sessionUserId;
  try {
    const dbUser =
      (await prisma.user.findUnique({ where: { id: sessionUserId }, select: { id: true } })) ??
      (sessionEmail
        ? await prisma.user.findUnique({
            where: { email: sessionEmail.toLowerCase() },
            select: { id: true },
          })
        : null);
    if (dbUser) effectiveUserId = dbUser.id;

    const [profile, latestResume] = await Promise.all([
      prisma.studentProfile.findUnique({ where: { userId: effectiveUserId } }),
      prisma.resumeAnalysis.findFirst({ where: { userId: effectiveUserId }, orderBy: { createdAt: "desc" } }),
    ]);

    cvFileName = profile?.cvFileName ?? latestResume?.fileName ?? null;
    if (profile?.targetRoles?.length) {
      roleTitle = profile.targetRoles[0];
    }

    const parsed = latestResume?.parsedData as
      | { skills?: string[]; projects?: string[]; experience?: string[] }
      | null
      | undefined;

    let cvSkills: string[] = [];
    if (profile?.cvData && profile.cvData.includes("base64,")) {
      try {
        const base64 = profile.cvData.split("base64,")[1];
        if (base64) {
          const buffer = Buffer.from(base64, "base64");
          const { PDFParse } = await import("pdf-parse");
          const parser = new PDFParse({ data: buffer });
          const textResult = await parser.getText();
          await parser.destroy();
          const rawText = textResult.text?.trim() || "";
          if (rawText) cvSkills = extractSkillsFromText(rawText);
        }
      } catch {
        // Ignore CV PDF parse failure
      }
    }

    const merged = new Map<string, string>();
    for (const s of [...cvSkills, ...(parsed?.skills ?? []), ...(profile?.skills ?? [])]) {
      const clean = s.trim();
      if (clean && !merged.has(clean.toLowerCase())) {
        merged.set(clean.toLowerCase(), clean);
      }
    }
    skills = Array.from(merged.values());
    projects = parsed?.projects ?? [];
    experience = parsed?.experience ?? [];
  } catch {
    // Graceful fallback
  }

  return { cvFileName, skills, projects, experience, roleTitle, effectiveUserId };
}

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const resume = await loadUserResumeContext(session.user.id, session.user.email);
  return NextResponse.json({
    cvFileName: resume.cvFileName,
    skills: resume.skills,
    projects: resume.projects,
    roleTitle: resume.roleTitle,
  });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();

    if (body?.action === "mock-test") {
      const resume = await loadUserResumeContext(session.user.id, session.user.email);
      const roleTitle = typeof body.roleTitle === "string" && body.roleTitle.trim()
        ? body.roleTitle.trim()
        : resume.roleTitle;
      const questions = await generateResumeMockTestWithAI(resume.skills, roleTitle);
      return NextResponse.json({
        questions,
        cvFileName: resume.cvFileName,
        skills: resume.skills,
        roleTitle,
      });
    }

    if (body?.action === "chat") {
      const parsed = chatSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid chat request" }, { status: 400 });
      }
      const result = await chatWithChotaDonAI(
        parsed.data.history,
        session.user.name,
        parsed.data.language ?? "en"
      );
      return NextResponse.json(result);
    }

    if (body?.action === "turn") {
      const parsed = turnSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid interview turn" }, { status: 400 });
      }

      const resume = await loadUserResumeContext(session.user.id, session.user.email);
      const effectiveRole = parsed.data.roleTitle || resume.roleTitle;

      const result = await conductInterviewTurnWithAI(
        effectiveRole,
        parsed.data.mode,
        parsed.data.difficulty,
        parsed.data.history,
        parsed.data.finishNow,
        session.user.name,
        parsed.data.language ?? "en",
        {
          skills: resume.skills,
          projects: resume.projects,
          experience: resume.experience,
        }
      );

      let sessionId = parsed.data.sessionId;
      try {
        if (!sessionId) {
          const created = await prisma.interviewSession.create({
            data: {
              userId: resume.effectiveUserId,
              roleTitle: effectiveRole,
              mode: parsed.data.mode,
              difficulty: parsed.data.difficulty,
              questions: parsed.data.history as unknown as object,
              isDemoMode: result.isDemoMode,
              status: result.isFinished ? "COMPLETED" : "IN_PROGRESS",
            },
          });
          sessionId = created.id;
        } else if (result.isFinished && !sessionId.startsWith("demo-")) {
          await prisma.interviewSession.update({
            where: { id: sessionId },
            data: {
              answers: parsed.data.history as unknown as object,
              feedback: result.finalReport as unknown as object,
              overallScore: result.finalReport?.overallScore ?? 75,
              status: "COMPLETED",
              completedAt: new Date(),
            },
          });
          await prisma.activityLog.create({
            data: {
              userId: resume.effectiveUserId,
              action: "Completed AI Mock Interview",
              details: `${effectiveRole} (${result.finalReport?.overallScore ?? 75}%)`,
            },
          });
        }
      } catch {
        // Offline DB fallback
      }

      return NextResponse.json({ ...result, sessionId });
    }

    if (body?.action === "start") {
      const parsed = startSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: "Invalid start parameters" }, { status: 400 });

      const { questions, isDemoMode } = await generateInterviewQuestionsWithAI(
        parsed.data.roleTitle,
        parsed.data.mode,
        parsed.data.difficulty
      );

      try {
        const created = await prisma.interviewSession.create({
          data: {
            userId: session.user.id,
            roleTitle: parsed.data.roleTitle,
            mode: parsed.data.mode,
            difficulty: parsed.data.difficulty,
            questions: questions as unknown as object,
            isDemoMode,
            status: "IN_PROGRESS",
          },
        });
        return NextResponse.json({ session: created, questions, isDemoMode }, { status: 201 });
      } catch {
        return NextResponse.json(
          { session: { id: `demo-int-${Date.now()}` }, questions, isDemoMode: true },
          { status: 201 }
        );
      }
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Request failed" }, { status: 500 });
  }
}
