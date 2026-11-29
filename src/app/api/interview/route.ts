import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  chatWithChotaDonAI,
  conductInterviewTurnWithAI,
  generateInterviewQuestionsWithAI,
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
  roleTitle: z.string().min(2),
  mode: z.enum(["TECHNICAL", "BEHAVIORAL", "SYSTEM_DESIGN"]),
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

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();

    if (body?.action === "chat") {
      const parsed = chatSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid chat request" }, { status: 400 });
      }
      const result = await chatWithChotaDonAI(
        parsed.data.history,
        session.user.name,
        parsed.data.language ?? "hi"
      );
      return NextResponse.json(result);
    }

    if (body?.action === "turn") {
      const parsed = turnSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid interview turn" }, { status: 400 });
      }

      const result = await conductInterviewTurnWithAI(
        parsed.data.roleTitle,
        parsed.data.mode,
        parsed.data.difficulty,
        parsed.data.history,
        parsed.data.finishNow,
        session.user.name,
        parsed.data.language ?? "hi"
      );

      let sessionId = parsed.data.sessionId;
      try {
        if (!sessionId) {
          const created = await prisma.interviewSession.create({
            data: {
              userId: session.user.id,
              roleTitle: parsed.data.roleTitle,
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
              userId: session.user.id,
              action: "Completed AI Mock Interview",
              details: `${parsed.data.roleTitle} (${result.finalReport?.overallScore ?? 75}%)`,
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
