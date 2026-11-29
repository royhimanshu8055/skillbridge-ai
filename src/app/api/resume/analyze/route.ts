import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { analyzeResumeWithAI } from "@/lib/ai";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const pastedText = (formData.get("rawText") as string | null)?.trim() || "";
    const targetRole = (formData.get("targetRole") as string | null)?.trim() || "Full Stack Engineer";

    let rawText = pastedText;
    let fileName = "Pasted_Resume.txt";
    let fileSize = pastedText.length;

    if (file && file.size > 0) {
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        return NextResponse.json({ error: "Only PDF files are supported." }, { status: 400 });
      }
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: "PDF file must be 5MB or smaller." }, { status: 400 });
      }

      fileName = file.name;
      fileSize = file.size;
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      try {
        const { PDFParse } = await import("pdf-parse");
        const parser = new PDFParse({ data: buffer });
        const textResult = await parser.getText();
        await parser.destroy();
        rawText = textResult.text?.trim() || "";
      } catch (err) {
        console.error("PDF parse error:", err);
        return NextResponse.json(
          { error: "Could not extract text from this PDF. Try another PDF or paste your resume text." },
          { status: 400 }
        );
      }
    }

    if (!rawText || rawText.length < 30) {
      return NextResponse.json(
        { error: "Resume content is too short. Upload a readable PDF or paste at least 30 characters." },
        { status: 400 }
      );
    }

    const analysis = await analyzeResumeWithAI(rawText, targetRole);

    try {
      const saved = await prisma.resumeAnalysis.create({
        data: {
          userId: session.user.id,
          fileName,
          fileSize,
          rawText: rawText.slice(0, 15000),
          atsScore: analysis.atsScore,
          overallScore: analysis.overallScore,
          summary: analysis.summary,
          parsedData: analysis.parsedData as unknown as object,
          skillGaps: analysis.skillGaps as unknown as object,
          suggestions: analysis.suggestions as unknown as object,
          strengths: analysis.strengths as unknown as object,
          isDemoMode: analysis.isDemoMode,
        },
      });

      await prisma.activityLog.create({
        data: {
          userId: session.user.id,
          action: "Analyzed Resume PDF",
          details: `${fileName} (ATS: ${analysis.atsScore}/100)`,
        },
      });

      return NextResponse.json(
        {
          analysis: saved,
          extractedTextPreview: rawText.slice(0, 1000),
          isDemoMode: analysis.isDemoMode,
        },
        { status: 201 }
      );
    } catch {
      return NextResponse.json(
        {
          analysis: {
            id: `demo-resume-${Date.now()}`,
            fileName,
            fileSize,
            ...analysis,
            createdAt: new Date().toISOString(),
          },
          extractedTextPreview: rawText.slice(0, 1000),
          isDemoMode: true,
        },
        { status: 201 }
      );
    }
  } catch (err) {
    console.error("Resume analyze route error:", err);
    return NextResponse.json({ error: "Resume analysis failed" }, { status: 500 });
  }
}
