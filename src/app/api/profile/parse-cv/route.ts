import { NextResponse } from "next/server";
import OpenAI from "openai";
import { auth } from "@/lib/auth";
import { extractSkillsFromText } from "@/lib/ai";

function extractExistingSummaryFromCv(rawText: string): string | null {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const summaryHeading = /^(professional\s+summary|career\s+summary|summary|profile|about\s+me|career\s+objective|objective)\b[:\-]?$/i;
  const anySectionHeading =
    /^(education|academic|skills|technical\s+skills|projects|experience|work\s+experience|internships?|achievements|certifications|awards|languages|publications|references)\b/i;

  const startIdx = lines.findIndex((l) => l.length < 40 && summaryHeading.test(l));
  if (startIdx !== -1) {
    const collected: string[] = [];
    for (let i = startIdx + 1; i < lines.length && collected.length < 8; i++) {
      const line = lines[i];
      if (line.length < 40 && anySectionHeading.test(line)) break;
      collected.push(line);
    }
    const joined = collected.join(" ").replace(/\s+/g, " ").trim();
    if (joined.length >= 30) return joined;
  }

  // Also check inline "Summary: ..."
  const inlineIdx = lines.findIndex((l) => /^(professional\s+summary|summary|objective)\s*[:\-]\s*.{20,}/i.test(l));
  if (inlineIdx !== -1) {
    return lines[inlineIdx].replace(/^(professional\s+summary|summary|objective)\s*[:\-]\s*/i, "").trim();
  }

  return null;
}

async function generateCvSummary(
  rawText: string,
  name: string | undefined,
  skills: string[]
): Promise<{ headline: string; summary: string }> {
  const existingSummary = extractExistingSummaryFromCv(rawText);
  if (existingSummary) {
    return {
      headline: "",
      summary: existingSummary,
    };
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (apiKey) {
    try {
      const client = new OpenAI({
        apiKey,
        baseURL: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
      });
      const completion = await client.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "Extract a concise professional job headline and a 2-3 sentence first-person Professional Summary from this CV. Return strict JSON: { \"headline\": string, \"summary\": string }.",
          },
          { role: "user", content: rawText.slice(0, 8000) },
        ],
      });
      const content = completion.choices[0]?.message?.content;
      if (content) {
        const parsed = JSON.parse(content) as { headline?: string; summary?: string };
        if (parsed.summary) {
          return {
            headline: parsed.headline || "Software Developer",
            summary: parsed.summary,
          };
        }
      }
    } catch {
      // Fall through to deterministic summary
    }
  }

  const lower = rawText.toLowerCase();
  const isFullStack =
    (lower.includes("react") || lower.includes("next")) &&
    (lower.includes("node") || lower.includes("sql") || lower.includes("express") || lower.includes("django"));
  const isMl = lower.includes("machine learning") || lower.includes("pytorch") || lower.includes("tensorflow");
  const isBackend = lower.includes("node") || lower.includes("spring") || lower.includes("fastapi") || lower.includes("postgres");

  const headline = isMl
    ? "AI / ML Engineer"
    : isFullStack
      ? "Full Stack Developer"
      : isBackend
        ? "Backend Software Engineer"
        : "Software Developer";

  const topSkills = skills.slice(0, 6).join(", ");
  const hasIntern = /\bintern\b|\bexperience\b|\bengineer\b/i.test(rawText);
  const summary = `${headline}${name ? ` (${name})` : ""} with hands-on experience building scalable applications${topSkills ? ` using ${topSkills}` : ""}. ${hasIntern ? "Brings practical engineering and project delivery experience, " : ""}focused on writing clean, maintainable code and delivering reliable user-facing products.`;

  return { headline, summary };
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file || file.size === 0) {
      return NextResponse.json({ error: "No PDF file provided" }, { status: 400 });
    }
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json({ error: "Only PDF files are supported" }, { status: 400 });
    }
    if (file.size > 3 * 1024 * 1024) {
      return NextResponse.json({ error: "PDF must be 3MB or smaller" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const { PDFParse } = await import("pdf-parse");
    const parser = new PDFParse({ data: buffer });
    const textResult = await parser.getText();
    await parser.destroy();

    const rawText = (textResult.text || "").trim();
    if (!rawText) {
      return NextResponse.json({ error: "Could not extract readable text from PDF" }, { status: 400 });
    }

    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const phoneMatch = rawText.match(/(?:\+91[\s-]?)?[6-9]\d{9}|\+\d{1,3}[\s-]?\d{7,12}/);
    const githubMatch = rawText.match(/https?:\/\/(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i);
    const linkedinMatch = rawText.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);

    const rawFirstLine = lines[0]?.replace(/[•|\-–—]+\s*(curriculum vitae|resume|cv)\b/gi, "").trim();
    const candidateName =
      rawFirstLine && rawFirstLine.length <= 50 && !/@/.test(rawFirstLine) ? rawFirstLine : undefined;

    const skills = extractSkillsFromText(rawText);
    const { headline, summary } = await generateCvSummary(rawText, candidateName, skills);

    const lower = rawText.toLowerCase();
    const suggestedRoles = new Set<string>();
    const hasFrontend = skills.some((s) => ["React", "Next.js", "Angular", "Vue.js", "HTML", "CSS", "Tailwind CSS"].includes(s));
    const hasBackend = skills.some((s) => ["Node.js", "Express.js", "Django", "Flask", "FastAPI", "Spring Boot", "PostgreSQL", "MySQL", "MongoDB"].includes(s));
    const hasMl = skills.some((s) => ["Machine Learning", "Deep Learning", "PyTorch", "TensorFlow", "Scikit-learn", "Generative AI / LLMs"].includes(s));
    const hasCloud = skills.some((s) => ["Docker", "Kubernetes", "AWS", "Azure", "GCP", "CI/CD"].includes(s));
    const hasDesign = skills.includes("Figma") || /\bui\/ux\b|\bux\b|\bproduct design/i.test(lower);

    if (hasFrontend && hasBackend) suggestedRoles.add("Full Stack Developer");
    if (hasFrontend) suggestedRoles.add("Frontend Engineer");
    if (hasBackend) suggestedRoles.add("Backend Engineer");
    if (hasMl) {
      suggestedRoles.add("AI / ML Engineer");
      suggestedRoles.add("Data Scientist");
    }
    if (hasCloud) suggestedRoles.add("DevOps / Cloud Engineer");
    if (hasDesign) suggestedRoles.add("UI/UX Designer");
    if (skills.some((s) => ["SQL", "Power BI", "Tableau", "Pandas"].includes(s))) {
      suggestedRoles.add("Data Analyst");
    }
    if (suggestedRoles.size === 0) {
      suggestedRoles.add("Software Engineer");
    }

    return NextResponse.json({
      extracted: {
        name: candidateName,
        email: emailMatch?.[0],
        phone: phoneMatch?.[0],
        githubUrl: githubMatch?.[0],
        linkedinUrl: linkedinMatch?.[0],
        skills,
        headline,
        summary,
        suggestedRoles: Array.from(suggestedRoles),
      },
    });
  } catch (err) {
    console.error("CV parse error:", err);
    return NextResponse.json({ error: "Failed to parse CV PDF" }, { status: 500 });
  }
}
