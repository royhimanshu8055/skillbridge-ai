import OpenAI from "openai";

export interface ParsedResumeData {
  name: string;
  education: string[];
  skills: string[];
  projects: string[];
  experience: string[];
}

export interface ResumeSkillGap {
  skill: string;
  priority: "High" | "Medium" | "Low";
  reason: string;
}

export interface ResumeAnalysisResult {
  atsScore: number;
  overallScore: number;
  summary: string;
  parsedData: ParsedResumeData;
  skillGaps: ResumeSkillGap[];
  strengths: string[];
  suggestions: string[];
  isDemoMode: boolean;
}

export interface GeneratedRoadmapResult {
  targetRole: string;
  estimatedWeeks: number;
  isDemoMode: boolean;
  milestones: {
    weekNumber: number;
    title: string;
    description: string;
    skills: string[];
    resources: { title: string; type: string }[];
  }[];
}

export interface InterviewQuestionItem {
  id: string;
  question: string;
  topic: string;
}

export interface InterviewEvaluationResult {
  overallScore: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  perQuestion: { score: number; comment: string }[];
  isDemoMode: boolean;
}

function getOpenAIClient(): OpenAI | null {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;
  return new OpenAI({
    apiKey,
    baseURL: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
  });
}

const SKILL_PATTERNS: { name: string; pattern: RegExp }[] = [
  { name: "TypeScript", pattern: /\btypescript\b/i },
  { name: "JavaScript", pattern: /\bjavascript\b|\bjs\b/i },
  { name: "Python", pattern: /\bpython\b/i },
  { name: "Java", pattern: /\bjava\b(?!script)/i },
  { name: "C++", pattern: /\bc\+\+\b/i },
  { name: "C#", pattern: /\bc#\b|\.net\b/i },
  { name: "C", pattern: /(?:^|[\s,|/•(])c(?:$|[\s,|/•)])/im },
  { name: "Go", pattern: /\bgolang\b|\bgo\s+(?:lang|backend|microservices|gin|fiber)\b/i },
  { name: "Rust", pattern: /\brust\b/i },
  { name: "React", pattern: /\breact(?:\.js|js)?\b/i },
  { name: "Next.js", pattern: /\bnext(?:\.js|js)\b/i },
  { name: "Angular", pattern: /\bangular\b/i },
  { name: "Vue.js", pattern: /\bvue(?:\.js|js)?\b/i },
  { name: "HTML", pattern: /\bhtml5?\b/i },
  { name: "CSS", pattern: /\bcss3?\b/i },
  { name: "Tailwind CSS", pattern: /\btailwind(?:\s*css)?\b/i },
  { name: "Node.js", pattern: /\bnode(?:\.js|js)\b/i },
  { name: "Express.js", pattern: /\bexpress(?:\.js|js)\b/i },
  { name: "Django", pattern: /\bdjango\b/i },
  { name: "Flask", pattern: /\bflask\b/i },
  { name: "FastAPI", pattern: /\bfastapi\b/i },
  { name: "Spring Boot", pattern: /\bspring\s*boot\b/i },
  { name: "SQL", pattern: /\bsql\b(?!ite)/i },
  { name: "PostgreSQL", pattern: /\bpostgres(?:ql)?\b/i },
  { name: "MySQL", pattern: /\bmysql\b/i },
  { name: "MongoDB", pattern: /\bmongodb\b/i },
  { name: "Redis", pattern: /\bredis\b/i },
  { name: "Prisma", pattern: /\bprisma\b/i },
  { name: "Firebase", pattern: /\bfirebase\b/i },
  { name: "Supabase", pattern: /\bsupabase\b/i },
  { name: "Docker", pattern: /\bdocker\b/i },
  { name: "Kubernetes", pattern: /\bkubernetes\b|\bk8s\b/i },
  { name: "AWS", pattern: /\baws\b|amazon web services/i },
  { name: "Azure", pattern: /\bazure\b/i },
  { name: "GCP", pattern: /\bgcp\b|google cloud/i },
  { name: "Git", pattern: /\bgit\b(?!hub|lab)/i },
  { name: "GitHub Actions", pattern: /\bgithub actions\b/i },
  { name: "CI/CD", pattern: /\bci\/cd\b|\bci-cd\b/i },
  { name: "Linux", pattern: /\blinux\b/i },
  { name: "GraphQL", pattern: /\bgraphql\b/i },
  { name: "REST APIs", pattern: /\brest(?:\s*api|\s*apis|ful)\b/i },
  { name: "Microservices", pattern: /\bmicroservices?\b/i },
  { name: "System Design", pattern: /\bsystem design\b/i },
  { name: "Data Structures", pattern: /\bdata structures\b|\bdsa\b/i },
  { name: "Algorithms", pattern: /\balgorithms?\b|\bdsa\b/i },
  { name: "OOP", pattern: /\boops?\b|object[- ]oriented/i },
  { name: "DBMS", pattern: /\bdbms\b|database management/i },
  { name: "Operating Systems", pattern: /\boperating systems?\b/i },
  { name: "Computer Networks", pattern: /\bcomputer networks?\b/i },
  { name: "Machine Learning", pattern: /\bmachine learning\b/i },
  { name: "Deep Learning", pattern: /\bdeep learning\b/i },
  { name: "PyTorch", pattern: /\bpytorch\b/i },
  { name: "TensorFlow", pattern: /\btensorflow\b/i },
  { name: "Scikit-learn", pattern: /\bscikit[- ]learn\b|\bsklearn\b/i },
  { name: "Pandas", pattern: /\bpandas\b/i },
  { name: "NumPy", pattern: /\bnumpy\b/i },
  { name: "Generative AI / LLMs", pattern: /\bgenerative ai\b|\bllm\b|\blangchain\b|\bopenai\b/i },
  { name: "Power BI", pattern: /\bpower\s*bi\b/i },
  { name: "Tableau", pattern: /\btableau\b/i },
  { name: "Figma", pattern: /\bfigma\b/i },
];

export function extractSkillsFromText(text: string): string[] {
  return SKILL_PATTERNS.filter((s) => s.pattern.test(text)).map((s) => s.name);
}

function extractSectionLines(lines: string[], headings: RegExp, stopHeadings: RegExp, limit: number): string[] {
  const startIdx = lines.findIndex((l) => l.length < 45 && headings.test(l));
  if (startIdx === -1) return [];
  const collected: string[] = [];
  for (let i = startIdx + 1; i < lines.length && collected.length < limit; i++) {
    const line = lines[i];
    if (line.length < 45 && stopHeadings.test(line)) break;
    if (line.length >= 4) collected.push(line);
  }
  return collected;
}

function extractDeterministicResume(rawText: string, targetRole: string): ResumeAnalysisResult {
  const skills = SKILL_PATTERNS.filter((s) => s.pattern.test(rawText)).map((s) => s.name);

  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const anySectionHeading =
    /^(education|academic|skills|technical skills|projects|experience|work experience|internships?|achievements|certifications|summary|objective|publications)\b/i;

  const secEducation = extractSectionLines(lines, /^(education|academic)\b/i, anySectionHeading, 5);
  const secProjects = extractSectionLines(lines, /^(projects|personal projects|academic projects)\b/i, anySectionHeading, 6);
  const secExperience = extractSectionLines(lines, /^(experience|work experience|internships?|employment)\b/i, anySectionHeading, 6);

  const education = secEducation.length
    ? secEducation
    : lines.filter((l) => /b\.?tech|b\.?e\.?|bachelor|m\.?tech|university|institute|college|cgpa|gpa/i.test(l)).slice(0, 3);
  const projects = secProjects.length
    ? secProjects
    : lines.filter((l) => /\b(built|developed|engineered|designed|architected|implemented)\b/i.test(l)).slice(0, 4);
  const experience = secExperience.length
    ? secExperience
    : lines.filter((l) => /\b(intern|internship|software engineer|developer at|worked at)\b/i.test(l)).slice(0, 4);

  const roleTargetSkills: Record<string, string[]> = {
    "Full Stack Engineer": ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Redis", "Docker", "System Design"],
    "Backend Engineer": ["Node.js", "Java", "Python", "PostgreSQL", "Redis", "Docker", "Kubernetes", "System Design", "REST APIs"],
    "AI / ML Engineer": ["Python", "PyTorch", "TensorFlow", "Scikit-learn", "Machine Learning", "FastAPI", "SQL", "Docker"],
    "Frontend Engineer": ["TypeScript", "JavaScript", "React", "Next.js", "HTML", "CSS", "Tailwind CSS", "GraphQL"],
  };

  const expected = roleTargetSkills[targetRole] ?? roleTargetSkills["Full Stack Engineer"];
  const missing = expected.filter((req) => !skills.some((s) => s.toLowerCase() === req.toLowerCase()));
  const roleCoverage = Math.round(((expected.length - missing.length) / expected.length) * 100);

  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(rawText);
  const hasLinks = /github\.com|linkedin\.com/i.test(rawText);
  const hasMetrics = /\b\d+%|\b\d+\+|\b\d+ms\b|\b\d+x\b/i.test(rawText);
  const sectionScore =
    (education.length > 0 ? 12 : 0) +
    (skills.length >= 4 ? 15 : skills.length * 3) +
    (projects.length > 0 ? 12 : 0) +
    (experience.length > 0 ? 10 : 0) +
    (hasEmail ? 5 : 0) +
    (hasLinks ? 6 : 0) +
    (hasMetrics ? 10 : 0);

  const atsScore = Math.min(96, Math.max(25, Math.round(sectionScore + roleCoverage * 0.3)));
  const overallScore = Math.min(95, Math.max(25, Math.round((atsScore + roleCoverage) / 2)));

  const strengths: string[] = [];
  if (skills.length > 0) {
    strengths.push(`Detected ${skills.length} technical skills (${skills.slice(0, 6).join(", ")})`);
  }
  if (hasMetrics) strengths.push("Includes quantified engineering metrics or outcomes");
  if (hasLinks) strengths.push("Includes GitHub / LinkedIn profile links");
  if (education.length > 0) strengths.push("Education section clearly parsed");
  if (projects.length > 0) strengths.push(`Parsed ${projects.length} project entries`);
  if (strengths.length === 0) {
    strengths.push("Document text extracted successfully");
  }

  const suggestions: string[] = [];
  if (!hasMetrics) {
    suggestions.push("Add quantified impact metrics (e.g., 'Reduced API latency by 35%' or 'Served 1,000+ users') to project bullets.");
  }
  if (!hasLinks) {
    suggestions.push("Add clickable GitHub and LinkedIn links in your header.");
  }
  if (missing.length > 0) {
    suggestions.push(`Consider adding hands-on experience or projects with ${missing.slice(0, 3).join(", ")} to improve ATS keyword coverage.`);
  }
  if (experience.length === 0) {
    suggestions.push("Highlight internships, open-source contributions, or freelance engineering work under an Experience section.");
  }

  const atsTier =
    atsScore >= 80
      ? "Strong ATS readiness"
      : atsScore >= 60
      ? "Good ATS foundation"
      : "Needs ATS optimization";

  return {
    atsScore,
    overallScore,
    summary:
      skills.length === 0
        ? `Parsed ${rawText.length} characters from your resume, but no standard technical keywords were detected. Ensure your PDF uses selectable text (not a scanned image) and includes a clear Skills section.`
        : `${atsTier}: Identified ${skills.length} technical skills${hasMetrics ? " with quantified impact metrics" : ""}${education.length > 0 || projects.length > 0 ? " and structured resume sections" : ""}. ${missing.length > 0 ? `Adding ${missing.slice(0, 2).join(" and ")} can further boost recruiter search visibility.` : "Well-aligned with standard ATS keyword benchmarks."}`,
    parsedData: {
      name: lines[0]?.slice(0, 60) || "Candidate",
      education,
      skills,
      projects,
      experience,
    },
    skillGaps: missing.slice(0, 4).map((skill, idx) => ({
      skill,
      priority: idx < 2 ? "High" : "Medium",
      reason: "Frequently screened for in modern engineering ATS filters.",
    })),
    strengths,
    suggestions,
    isDemoMode: true,
  };
}

export async function analyzeResumeWithAI(
  rawText: string,
  targetRole = "Full Stack Engineer"
): Promise<ResumeAnalysisResult> {
  const client = getOpenAIClient();
  if (!client) {
    return extractDeterministicResume(rawText, targetRole);
  }

  try {
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are an expert technical recruiter and ATS analyzer. Return strict JSON with keys: atsScore (number 0-100), overallScore (number 0-100), summary (string), parsedData ({name, education: string[], skills: string[], projects: string[], experience: string[]}), skillGaps ({skill, priority: 'High'|'Medium'|'Low', reason}[]), strengths (string[]), suggestions (string[]).",
        },
        {
          role: "user",
          content: `Target Role: ${targetRole}\n\nResume Text:\n${rawText.slice(0, 12000)}`,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) return extractDeterministicResume(rawText, targetRole);
    const parsed = JSON.parse(content) as Omit<ResumeAnalysisResult, "isDemoMode">;
    return { ...parsed, isDemoMode: false };
  } catch {
    return extractDeterministicResume(rawText, targetRole);
  }
}

export async function generateRoadmapWithAI(
  targetRole: string,
  currentSkills: string[],
  level = "Intermediate"
): Promise<GeneratedRoadmapResult> {
  const client = getOpenAIClient();
  if (!client) {
    const missingCore = ["System Design", "Redis", "Docker", "CI/CD"].filter(
      (s) => !currentSkills.some((c) => c.toLowerCase() === s.toLowerCase())
    );
    return {
      targetRole,
      estimatedWeeks: 6,
      isDemoMode: true,
      milestones: [
        {
          weekNumber: 1,
          title: `${targetRole} Core Foundations & Type Safety`,
          description: "Solidify language idioms, strict validation, and modular architecture.",
          skills: currentSkills.slice(0, 3).length ? currentSkills.slice(0, 3) : ["TypeScript", "DSA"],
          resources: [
            { title: "Official Documentation Deep Dive", type: "Docs" },
            { title: "Clean Architecture Patterns", type: "Article" },
          ],
        },
        {
          weekNumber: 2,
          title: "Database Modeling & Query Performance",
          description: "Master relational schema design, indexing, and transaction safety.",
          skills: ["PostgreSQL", "SQL", "Indexing"],
          resources: [{ title: "PostgreSQL Indexing Guide", type: "Guide" }],
        },
        {
          weekNumber: 3,
          title: `Bridging Key Gap: ${missingCore[0] || "Caching & Queues"}`,
          description: "Build a production-ready caching and async job processing layer.",
          skills: [missingCore[0] || "Redis", "Performance"],
          resources: [{ title: "Distributed Caching Lab", type: "Course" }],
        },
        {
          weekNumber: 4,
          title: "System Design & Scalability",
          description: "Practice designing URL shorteners, notification engines, and rate limiters.",
          skills: ["System Design", "Load Balancing", "CAP Theorem"],
          resources: [{ title: "System Design Primer", type: "GitHub" }],
        },
        {
          weekNumber: 5,
          title: "Containers, CI/CD & Cloud Deployment",
          description: "Containerize full-stack services with Docker and automate tests via GitHub Actions.",
          skills: ["Docker", "GitHub Actions", "Observability"],
          resources: [{ title: "Docker Production Checklist", type: "Docs" }],
        },
        {
          weekNumber: 6,
          title: "Placement Sprint & Mock Interviews",
          description: "Timed coding rounds + STAR behavioral storytelling.",
          skills: ["DSA", "Mock Interviews", "Communication"],
          resources: [{ title: "NeetCode 150 Roadmap", type: "Practice" }],
        },
      ],
    };
  }

  try {
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "Generate a 6-week personalized career learning roadmap as strict JSON: { targetRole, estimatedWeeks: 6, milestones: [{ weekNumber, title, description, skills: string[], resources: [{title, type}] }] }.",
        },
        {
          role: "user",
          content: `Target Role: ${targetRole}, Level: ${level}, Current Skills: ${currentSkills.join(", ")}`,
        },
      ],
    });
    const content = completion.choices[0]?.message?.content;
    if (!content) throw new Error("Empty AI response");
    const parsed = JSON.parse(content) as Omit<GeneratedRoadmapResult, "isDemoMode">;
    return { ...parsed, isDemoMode: false };
  } catch {
    return generateRoadmapWithAI_Fallback(targetRole, currentSkills);
  }
}

function generateRoadmapWithAI_Fallback(targetRole: string, currentSkills: string[]): GeneratedRoadmapResult {
  return {
    targetRole,
    estimatedWeeks: 6,
    isDemoMode: true,
    milestones: [
      {
        weekNumber: 1,
        title: `${targetRole} Core Foundations`,
        description: "Review core language, data structures, and clean code practices.",
        skills: currentSkills.slice(0, 3),
        resources: [{ title: "Core Engineering Handbook", type: "Docs" }],
      },
      {
        weekNumber: 2,
        title: "Backend & Data Persistence",
        description: "Design normalized schemas and optimize SQL queries.",
        skills: ["PostgreSQL", "API Design"],
        resources: [{ title: "SQL Performance Tuning", type: "Guide" }],
      },
      {
        weekNumber: 3,
        title: "Caching & Distributed Patterns",
        description: "Implement Redis caching and idempotent APIs.",
        skills: ["Redis", "System Design"],
        resources: [{ title: "Redis Patterns", type: "Article" }],
      },
      {
        weekNumber: 4,
        title: "Testing & CI/CD Automation",
        description: "Write integration tests and configure GitHub Actions.",
        skills: ["Docker", "CI/CD"],
        resources: [{ title: "GitHub Actions Guide", type: "Docs" }],
      },
    ],
  };
}

export async function generateInterviewQuestionsWithAI(
  roleTitle: string,
  mode: "TECHNICAL" | "BEHAVIORAL" | "SYSTEM_DESIGN",
  difficulty: string
): Promise<{ questions: InterviewQuestionItem[]; isDemoMode: boolean }> {
  const client = getOpenAIClient();
  const fallbackQuestions: Record<string, InterviewQuestionItem[]> = {
    TECHNICAL: [
      { id: "q1", topic: "Backend & APIs", question: `For a ${roleTitle} role, how do you design idempotent REST APIs and handle retry storms?` },
      { id: "q2", topic: "Databases", question: "Explain database indexing trade-offs and when a composite index outperforms single-column indexes." },
      { id: "q3", topic: "Frontend / Architecture", question: "How do you prevent unnecessary re-renders and optimize Core Web Vitals in a large React/Next.js app?" },
    ],
    BEHAVIORAL: [
      { id: "q1", topic: "Ownership", question: "Tell me about a time a production or project deadline was at risk. How did you prioritize and deliver?" },
      { id: "q2", topic: "Conflict Resolution", question: "Describe a technical disagreement with a teammate and how you reached an objective decision." },
      { id: "q3", topic: "Learning Agility", question: "What is the hardest bug you debugged recently, and what systematic process led you to the root cause?" },
    ],
    SYSTEM_DESIGN: [
      { id: "q1", topic: "Scalability", question: `Design a campus placement portal supporting 50,000 concurrent students during peak drive registration.` },
      { id: "q2", topic: "Caching & Storage", question: "How would you design a real-time notification and job-matching feed with low read latency?" },
      { id: "q3", topic: "Reliability", question: "How do you ensure zero data loss for asynchronous resume parsing jobs under traffic spikes?" },
    ],
  };

  if (!client) {
    return { questions: fallbackQuestions[mode] ?? fallbackQuestions.TECHNICAL, isDemoMode: true };
  }

  try {
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "Return strict JSON: { questions: [{ id, topic, question }] } with exactly 3 interview questions.",
        },
        {
          role: "user",
          content: `Role: ${roleTitle}, Mode: ${mode}, Difficulty: ${difficulty}`,
        },
      ],
    });
    const content = completion.choices[0]?.message?.content;
    if (!content) throw new Error("Empty");
    const parsed = JSON.parse(content) as { questions: InterviewQuestionItem[] };
    return { questions: parsed.questions, isDemoMode: false };
  } catch {
    return { questions: fallbackQuestions[mode] ?? fallbackQuestions.TECHNICAL, isDemoMode: true };
  }
}

export async function evaluateInterviewWithAI(
  roleTitle: string,
  mode: string,
  questions: InterviewQuestionItem[],
  answers: string[]
): Promise<InterviewEvaluationResult> {
  const client = getOpenAIClient();

  const deterministicEval = (): InterviewEvaluationResult => {
    const perQuestion = questions.map((_, idx) => {
      const ans = (answers[idx] || "").trim();
      const words = ans.split(/\s+/).filter(Boolean).length;
      const score = Math.min(95, Math.max(48, 52 + Math.min(35, words * 1.1)));
      return {
        score: Math.round(score),
        comment:
          words > 25
            ? "Well-structured answer with solid technical depth. Adding concrete trade-offs or metrics would make it standout."
            : "Good start—expand with specific examples, architecture trade-offs, or STAR outcomes.",
      };
    });
    const overallScore = Math.round(
      perQuestion.reduce((acc, q) => acc + q.score, 0) / Math.max(1, perQuestion.length)
    );
    return {
      overallScore,
      summary: `Interview Evaluation for ${roleTitle} (${mode}): Overall readiness score ${overallScore}/100.`,
      strengths: [
        "Clear communication of core concepts",
        "Structured problem-solving approach",
      ],
      improvements: [
        "Quantify system constraints (latency, QPS, memory) where applicable",
        "Mention failure modes and edge-case handling explicitly",
      ],
      perQuestion,
      isDemoMode: true,
    };
  };

  if (!client) return deterministicEval();

  try {
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "Evaluate the candidate's interview answers. Return strict JSON: { overallScore: number, summary: string, strengths: string[], improvements: string[], perQuestion: [{ score: number, comment: string }] }.",
        },
        {
          role: "user",
          content: JSON.stringify({ roleTitle, mode, questions, answers }),
        },
      ],
    });
    const content = completion.choices[0]?.message?.content;
    if (!content) return deterministicEval();
    const parsed = JSON.parse(content) as Omit<InterviewEvaluationResult, "isDemoMode">;
    return { ...parsed, isDemoMode: false };
  } catch {
    return deterministicEval();
  }
}

export interface InterviewChatMessage {
  role: "interviewer" | "candidate";
  content: string;
}

export interface InterviewTurnResult {
  reply: string;
  isFinished: boolean;
  isDemoMode: boolean;
  finalReport?: {
    overallScore: number;
    technicalDepth: number;
    communication: number;
    problemSolving: number;
    summary: string;
    strengths: string[];
    improvements: string[];
  };
}

export interface ResumeContextInput {
  skills?: string[];
  projects?: string[];
  experience?: string[];
}

export interface MockTestQuestion {
  id: string;
  skill: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export async function conductInterviewTurnWithAI(
  roleTitle: string,
  mode: "TECHNICAL" | "BEHAVIORAL" | "SYSTEM_DESIGN",
  difficulty: string,
  history: InterviewChatMessage[],
  finishNow = false,
  candidateName = "Candidate",
  language: "hi" | "en" = "en",
  resumeContext?: ResumeContextInput
): Promise<InterviewTurnResult> {
  const candidateTurns = history.filter((m) => m.role === "candidate").length;
  const lastCandidateText = (history[history.length - 1]?.role === "candidate" ? history[history.length - 1].content : "").toLowerCase();
  const maxTurns = 6;
  const shouldFinish = finishNow || lastCandidateText.includes("end interview") || candidateTurns >= maxTurns;
  const client = getOpenAIClient();
  const firstName = candidateName.split(" ")[0] || "Candidate";
  const isHindi = language === "hi";
  const cvSkills = resumeContext?.skills?.slice(0, 6) ?? [];
  const cvSkillSummary = cvSkills.length > 0 ? cvSkills.join(", ") : "";

  const fallbackTurn = (): InterviewTurnResult => {
    if (candidateTurns === 0) {
      return {
        reply: isHindi
          ? `नमस्ते ${firstName}। ${cvSkillSummary ? `आपके रिज़्यूमे में मैंने ${cvSkillSummary} देखा है। ` : ""}इंटरव्यू शुरू करने के लिए, अपने रिज़्यूमे के एक मुख्य प्रोजेक्ट का 60-सेकंड का हाई-लेवल वॉकथ्रू दीजिए: प्रॉब्लम क्या थी, आपने खुद क्या बनाया और उसका रिज़ल्ट क्या रहा?`
          : `Hello ${firstName}. ${cvSkillSummary ? `I reviewed your resume and noted skills including ${cvSkillSummary}. ` : ""}To begin, give me a 60-second high-level walkthrough of a key project from your resume: the problem it solved, what you personally built and owned, your tech stack, and the measurable outcome.`,
        isFinished: false,
        isDemoMode: true,
      };
    }

    const lastAnswer = (history[history.length - 1]?.content || "").trim();
    const prevQuestion = (history[history.length - 2]?.content || "").toLowerCase();
    const askedText = history
      .filter((m) => m.role === "interviewer")
      .map((m) => m.content.toLowerCase())
      .join(" ");
    const lowerAns = lastAnswer.toLowerCase();
    const words = lastAnswer.split(/\s+/).filter(Boolean).length;

    if (shouldFinish) {
      const candidateMessages = history.filter((m) => m.role === "candidate");
      const avgWords =
        candidateMessages.reduce((acc, m) => acc + m.content.split(/\s+/).filter(Boolean).length, 0) /
        Math.max(1, candidateTurns);
      const overallScore = Math.min(92, Math.max(45, Math.round(52 + Math.min(34, avgWords * 0.9))));
      return {
        reply: isHindi
          ? `बहुत बढ़िया बातचीत रही ${firstName}! आज इतने अच्छे से जवाब देने के लिए धन्यवाद। आपका फाइनल स्कोरकार्ड नीचे तैयार है!`
          : `Aww, that was a really nice chat, ${firstName}! Thanks for being so open and thoughtful today. I've put together your honest scorecard right below—take a look!`,
        isFinished: true,
        isDemoMode: true,
        finalReport: {
          overallScore,
          technicalDepth: Math.min(95, overallScore + 1),
          communication: Math.min(95, overallScore + 3),
          problemSolving: overallScore,
          summary: isHindi
            ? `${firstName} के लिए इंटरव्यू मूल्यांकन (${roleTitle} - ${mode}): ${overallScore}/100।`
            : `Interview Evaluation for ${firstName} (${roleTitle} - ${mode}): ${overallScore}/100.`,
          strengths: isHindi
            ? ["इंटरव्यू में सहज और स्वाभाविक बातचीत", words > 15 ? "बात को साफ तरीके से समझाया" : "सीधे और छोटे जवाब"]
            : ["Engaged naturally in conversation and intro", words > 18 ? "Shared clear reasoning in full sentences" : "Direct responses"],
          improvements: isHindi
            ? ["टेक्निकल जवाबों में कैशिंग, इंडेक्सिंग और ट्रेड-ऑफ्स के उदाहरण जोड़ें", "अपने प्रोजेक्ट्स के असर को नंबरों में बताएं"]
            : [
                "Back up technical claims with concrete mechanisms (caching, indexing, complexity, trade-offs)",
                "Share specific real-world metrics or lessons learned from your projects",
              ],
        },
      };
    }

    if (isHindi) {
      if (candidateTurns === 1) {
        const q1Hindi: Record<string, string[]> = {
          TECHNICAL: [
            `मान लीजिए आपकी वेबसाइट पर ट्रैफिक बढ़ने से एक API 8 सेकंड में जवाब दे रही है। आप कैसे पता लगाएंगे कि दिक्कत कहाँ है और इसे तेज़ कैसे करेंगे?`,
            `अगर आपको शुरू से लॉगिन और डैशबोर्ड बनाना हो, तो यूज़र का पासवर्ड और सेशन हैकर्स से सुरक्षित कैसे रखेंगे?`,
          ],
          BEHAVIORAL: [
            `ईमानदारी से बताइए — कभी ऐसा हुआ है जब किसी प्रोजेक्ट की डेडलाइन बहुत पास थी और कुछ टूट गया हो? आपने उस प्रेशर को कैसे संभाला?`,
            `क्या कभी टीममेट के साथ किसी टेक्निकल फैसले पर आपकी बहस हुई है? आपने उसे कैसे सुलझाया?`,
          ],
          SYSTEM_DESIGN: [
            `मान लीजिए एक ही मिनट में 50,000 छात्र कॉलेज प्लेसमेंट पोर्टल खोलते हैं। आप सर्वर को क्रैश होने से कैसे बचाएंगे?`,
            `आप ऐसा नोटिफिकेशन सिस्टम कैसे बनाएंगे जिससे छात्रों को तुरंत अलर्ट मिले और मुख्य ऐप भी धीमी न हो?`,
          ],
        };
        const pool = q1Hindi[mode] ?? q1Hindi.TECHNICAL;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        if (words < 6) {
          return {
            reply: `अरे वाह ${firstName}, काफी छोटा परिचय था! अगली बार अपने प्रोजेक्ट्स के बारे में थोड़ा खुलकर बताइएगा। चलिए पहले सवाल से शुरू करते हैं: ${picked}`,
            isFinished: false,
            isDemoMode: true,
          };
        }
        return {
          reply: `बहुत अच्छा लगा जानकर ${firstName}! चलिए अब पहले सवाल की तरफ चलते हैं: ${picked}`,
          isFinished: false,
          isDemoMode: true,
        };
      }

      const hindiChecks: { matchQ: RegExp; expected: RegExp; correction: string }[] = [
        {
          matchQ: /8 सेकंड|तेज़|दिक्कत/i,
          expected: /cache|redis|index|query|sql|database|कैश|इंडेक्स|डेटाबेस|लॉग|प्रोफाइल/i,
          correction:
            "अरे थोड़ा रुकिए — बैकएंड धीमा होने पर सिर्फ रीस्टार्ट करना सही हल नहीं है। असल में हम स्लो SQL क्वेरी चेक करते हैं, डेटाबेस इंडेक्स लगाते हैं और Redis कैशिंग इस्तेमाल करते हैं।",
        },
        {
          matchQ: /पासवर्ड|सुरक्षित|लॉगिन/i,
          expected: /hash|bcrypt|argon|jwt|cookie|https|हैश|एनक्रिप्ट|टोकन|कुकी/i,
          correction:
            "ध्यान दीजिए — पासवर्ड कभी सीधे सेव नहीं करते! हमेशा bcrypt या Argon2 से हैश करना चाहिए और HTTPS के साथ HttpOnly कुकीज़ यूज़ करनी चाहिए।",
        },
      ];

      const matchedRule = hindiChecks.find((c) => c.matchQ.test(prevQuestion));
      const isVague = words < 5 || /पता नहीं|नहीं पता|skip|don'?t know|idk/i.test(lowerAns);
      const isWrong = matchedRule ? !matchedRule.expected.test(lowerAns) : false;

      const hindiPool = [
        { key: "postgresql", text: "एक और सवाल: आप कब PostgreSQL चुनेंगे और कब MongoDB चुनेंगे? दोनों में मुख्य फर्क क्या है?" },
        { key: "बग", text: "आपके अब तक के सबसे मुश्किल बग के बारे में बताइए — आपने उसे कैसे ढूंढा और ठीक किया?" },
        { key: "थर्ड-पार्टी", text: "अगर कोई बाहरी API अचानक बंद हो जाए या टाइमआउट दे, तो आपका बैकएंड उसे कैसे संभालेगा?" },
        { key: "react", text: "अगर कोई React पेज टाइप या स्क्रॉल करते समय अटकने लगे, तो आप सबसे पहले क्या चेक करेंगे?" },
        { key: "टेस्टिंग", text: "जब समय कम हो, तो आप कैसे तय करते हैं कि किस हिस्से के लिए ऑटोमेटेड टेस्ट लिखना सबसे ज़रूरी है?" },
      ];
      const unasked = hindiPool.filter((q) => !askedText.includes(q.key));
      const pool = unasked.length > 0 ? unasked : hindiPool;
      const nextQ = pool[Math.floor(Math.random() * pool.length)].text;

      if (isVague) {
        return {
          reply: `कोई बात नहीं ${firstName}, कभी-कभी दिमाग से निकल जाता है! चलिए अगला सवाल देखते हैं: ${nextQ}`,
          isFinished: false,
          isDemoMode: true,
        };
      }
      if (isWrong && matchedRule) {
        return {
          reply: `${matchedRule.correction} कोई बात नहीं, आगे बढ़ते हैं: ${nextQ}`,
          isFinished: false,
          isDemoMode: true,
        };
      }
      const warmHindi = [
        "बिलकुल सही! बहुत अच्छे से समझाया आपने।",
        "वाह, यह जवाब काफी प्रैक्टिकल और सटीक था!",
        "बिल्कुल ठीक सोच रहे हैं आप।",
      ];
      return {
        reply: `${warmHindi[candidateTurns % warmHindi.length]} ${nextQ}`,
        isFinished: false,
        isDemoMode: true,
      };
    }

    // Casual human reaction to what the user just mentioned
    const mentionedTech = ["react", "next", "node", "python", "java", "sql", "postgres", "ai", "docker", "typescript"].find(
      (t) => lowerAns.includes(t)
    );
    const feelsNervous = /\b(nervous|scared|tense|worried|first time|tired)\b/i.test(lowerAns);

    // Turn 1: Warm, human reaction to introduction + personalized Q1
    if (candidateTurns === 1) {
      const empathy = feelsNervous
        ? `Hey, totally normal to feel a bit nervous—you're doing fine, ${firstName}! `
        : mentionedTech
          ? `Oh nice, ${mentionedTech.toUpperCase()} is super fun to build with! `
          : `Lovely to meet you, ${firstName}! `;

      const q1Pool: Record<string, string[]> = {
        TECHNICAL: [
          `Imagine a user clicks 'Submit' in your app and the API takes 8 seconds to respond under traffic. How would you figure out what's slowing it down?`,
          `If you're building a login and dashboard flow from scratch, how do you keep user passwords and sessions safe from attackers?`,
        ],
        BEHAVIORAL: [
          `Tell me honestly—what's a time a project or team deadline went sideways, and how did you handle the pressure?`,
          `Have you ever disagreed with a teammate or friend on how to build something? How did you sort it out?`,
        ],
        SYSTEM_DESIGN: [
          `Suppose 50,000 students open your placement portal at the exact same minute when a big company drive opens. How do you stop the server from crashing?`,
          `How would you design a simple notification system so students get instant alerts without slowing down the main app?`,
        ],
      };
      const pool = q1Pool[mode] ?? q1Pool.TECHNICAL;
      const pickedQ1 = pool[Math.floor(Math.random() * pool.length)];

      if (words < 8) {
        return {
          reply: `Haha, short and sweet, ${firstName}! Next time feel free to brag a little more about your projects. Anyway, let's ease into our first question: ${pickedQ1}`,
          isFinished: false,
          isDemoMode: true,
        };
      }
      return { reply: empathy + pickedQ1, isFinished: false, isDemoMode: true };
    }

    // Evaluate technical accuracy of the previous answer like a human interviewer
    const checks: { matchQ: RegExp; expected: RegExp; correction: string }[] = [
      {
        matchQ: /8 seconds|slowing it down|slow|bottleneck|heavy traffic/i,
        expected: /cache|redis|index|query|sql|profil|log|pool|cdn|rate|load|async|queue|network|database/i,
        correction:
          "Hmm, hold on—that's not quite what causes a backend slowdown. Usually we check slow SQL queries, add database indexes, or put Redis caching in front so the server isn't doing repeated heavy work.",
      },
      {
        matchQ: /passwords|sessions safe|attackers|authentication/i,
        expected: /hash|bcrypt|argon|salt|jwt|cookie|https|http-only|csrf|token|oauth|encrypt/i,
        correction:
          "Wait a second—that's actually risky in production! You always want to hash passwords with bcrypt or Argon2, use HTTPS, and store session tokens in HttpOnly cookies.",
      },
      {
        matchQ: /50,000 students|crashing|notification system/i,
        expected: /load balancer|cache|redis|queue|cdn|scale|replica|rate limit|async|worker|database/i,
        correction:
          "Ooh, careful—without a load balancer, caching, and background queues, a single server would fall over under that spike!",
      },
    ];

    const matchedRule = checks.find((c) => c.matchQ.test(prevQuestion));
    const isTooShortOrVague = words < 7 || /\b(don'?t know|idk|no idea|not sure|skip|nothing)\b/i.test(lowerAns);
    const isFactuallyOff = matchedRule ? !matchedRule.expected.test(lowerAns) : false;

    const variedPool = [
      { key: "sql vs nosql", text: "Quick curiosity question: when would you pick PostgreSQL over MongoDB, and why?" },
      { key: "favorite bug", text: "What's the trickiest bug you've ever fixed, and how did you finally track it down?" },
      { key: "third-party api", text: "If an external API you depend on goes down or times out, how should your backend react gracefully?" },
      { key: "frontend perf", text: "When a React page feels laggy while typing or scrolling, what are the first things you check?" },
      { key: "code review", text: "If a teammate opens a messy pull request right before a demo, how do you give feedback without hurting their morale?" },
      { key: "testing", text: "How do you decide what's worth writing automated tests for when you're short on time?" },
    ];

    const unasked = variedPool.filter((q) => !askedText.includes(q.key.split(" ")[0]));
    const candidatePool = unasked.length > 0 ? unasked : variedPool;
    const nextQ = candidatePool[Math.floor(Math.random() * candidatePool.length)].text;

    if (isTooShortOrVague) {
      return {
        reply: `No worries at all if that one slipped your mind! Happens to everyone. Let's try a different angle: ${nextQ}`,
        isFinished: false,
        isDemoMode: true,
      };
    }

    if (isFactuallyOff && matchedRule) {
      return {
        reply: `${matchedRule.correction} That's a super common gotcha though. Moving right along: ${nextQ}`,
        isFinished: false,
        isDemoMode: true,
      };
    }

    const warmReactions = [
      "Yes! Spot on—I really like how clearly you explained that.",
      "Ooh, great answer! That shows real hands-on thinking.",
      "Totally agree with you there. Nice job!",
    ];
    const reaction = warmReactions[candidateTurns % warmReactions.length];

    return {
      reply: `${reaction} ${nextQ}`,
      isFinished: false,
      isDemoMode: true,
    };
  };

  if (!client) return fallbackTurn();

  try {
    if (shouldFinish) {
      const completion = await client.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `You are a senior hiring manager and technical lead wrapping up a rigorous ${difficulty} ${mode} project deep-dive interview with ${firstName} for ${roleTitle}. Evaluate the candidate's actual answers honestly (do not inflate scores if answers were vague or wrong). Cover: Clarity & Structure, Technical / Execution Depth (trade-offs), Ownership & Impact, and Weakest Answer & How to Rewrite It. Return strict JSON: { "reply": string, "overallScore": number, "technicalDepth": number, "communication": number, "problemSolving": number, "summary": string, "strengths": string[], "improvements": string[] }.`,
          },
          ...history.map((m) => ({
            role: (m.role === "interviewer" ? "assistant" : "user") as "assistant" | "user",
            content: m.content,
          })),
        ],
      });
      const content = completion.choices[0]?.message?.content;
      if (!content) return fallbackTurn();
      const parsed = JSON.parse(content) as {
        reply: string;
        overallScore: number;
        technicalDepth: number;
        communication: number;
        problemSolving: number;
        summary: string;
        strengths: string[];
        improvements: string[];
      };
      return {
        reply: parsed.reply,
        isFinished: true,
        isDemoMode: false,
        finalReport: {
          overallScore: parsed.overallScore,
          technicalDepth: parsed.technicalDepth,
          communication: parsed.communication,
          problemSolving: parsed.problemSolving,
          summary: parsed.summary,
          strengths: parsed.strengths,
          improvements: parsed.improvements,
        },
      };
    }

    if (candidateTurns === 0) {
      return {
        reply: isHindi
          ? `नमस्ते ${firstName}। ${cvSkillSummary ? `आपके रिज़्यूमे में मैंने ${cvSkillSummary} देखा है। ` : ""}शुरुआत करने के लिए, अपने रिज़्यूमे के एक मुख्य प्रोजेक्ट का 60-सेकंड का हाई-लेवल वॉकथ्रू दीजिए: प्रॉब्लम क्या थी, आपने खुद क्या बनाया, टेक स्टैक क्या था और उसका रिज़ल्ट क्या रहा?`
          : `Hello ${firstName}. ${cvSkillSummary ? `I reviewed your resume and noted skills including ${cvSkillSummary}. ` : ""}To begin, give me a 60-second high-level walkthrough of a key project from your resume: the problem it solved, what you personally built and owned, your tech stack, and the measurable outcome.`,
        isFinished: false,
        isDemoMode: false,
      };
    }

    const resumePrompt = cvSkillSummary
      ? `Candidate Resume Skills: ${cvSkillSummary}.${resumeContext?.projects?.length ? ` Resume Projects: ${resumeContext.projects.slice(0, 3).join("; ")}.` : ""} Ground your questions in the candidate's resume.`
      : "";

    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a senior hiring manager and technical lead conducting a rigorous project deep-dive interview with ${firstName} for a ${roleTitle} (${mode.toLowerCase().replace("_", " ")}) role. ${resumePrompt}
INTERVIEW RULES:
1. ${isHindi ? "Speak in concise, professional conversational Hindi (Devanagari script, using standard English technical words like API, React, SQL, Cache)." : "Speak in concise, realistic, professional English."}
2. Ask ONE question at a time. Never list multiple questions at once.
3. Follow up dynamically based on what ${firstName} actually said—probe architectural choices, rejected alternatives, edge cases, scaling bottlenecks, and real bugs/failures they debugged.
4. Do NOT accept vague buzzwords or surface-level answers. If they skip why they chose a tool over an alternative, push back and ask for their reasoning.
5. Do not give feedback or hints during the interview unless ${firstName} explicitly says "PAUSE FOR FEEDBACK". Keep responses under 85 words.`,
        },
        ...history.map((m) => ({
          role: (m.role === "interviewer" ? "assistant" : "user") as "assistant" | "user",
          content: m.content,
        })),
      ],
    });

    const reply = completion.choices[0]?.message?.content?.trim();
    if (!reply) return fallbackTurn();
    return { reply, isFinished: false, isDemoMode: false };
  } catch {
    return fallbackTurn();
  }
}

export async function chatWithChotaDonAI(
  history: InterviewChatMessage[],
  userName = "Friend",
  language: "hi" | "en" = "hi"
): Promise<{ reply: string; isDemoMode: boolean }> {
  const firstName = userName.split(" ")[0] || "दोस्त";
  const isHindi = language === "hi";
  const client = getOpenAIClient();

  const fallbackChat = async (): Promise<{ reply: string; isDemoMode: boolean }> => {
    if (history.length === 0) {
      return {
        reply: isHindi
          ? `हाय ${firstName}! मैं छोटा डॉन हूँ। बताइए, आज मैं आपकी क्या मदद कर सकती हूँ? आप मुझसे कोडिंग, करियर, या कोई भी सवाल पूछ सकते हैं।`
          : `Hi ${firstName}! I'm Chota Don, your AI assistant. Ask me anything—coding, career advice, or general knowledge!`,
        isDemoMode: true,
      };
    }

    const rawMsg = (history[history.length - 1]?.content || "").trim();
    const lastMsg = rawMsg.toLowerCase();

    // 1. Simple arithmetic (e.g., "what is 25 * 4" or "12 + 8")
    const mathMatch = rawMsg.match(/(\d+(?:\.\d+)?)\s*([+\-*/x×])\s*(\d+(?:\.\d+)?)/i);
    if (mathMatch) {
      const a = Number(mathMatch[1]);
      const op = mathMatch[2].toLowerCase();
      const b = Number(mathMatch[3]);
      const res =
        op === "+" ? a + b : op === "-" ? a - b : op === "/" ? (b !== 0 ? a / b : "∞") : a * b;
      return {
        reply: isHindi ? `इसका जवाब है ${res}।` : `The answer is ${res}.`,
        isDemoMode: true,
      };
    }

    // 2. Casual greetings & personal chat
    if (/कैसे हो|कैसी हो|how are you|क्या हाल/i.test(lastMsg)) {
      return {
        reply: isHindi
          ? `मैं बिलकुल बढ़िया हूँ ${firstName}! पूछने के लिए शुक्रिया। बताइए आपका दिन कैसा चल रहा है और क्या जानना चाहते हैं?`
          : `I'm doing great, ${firstName}! Thanks for asking. How is your day going?`,
        isDemoMode: true,
      };
    }
    if (/नाम|who are you|कौन हो/i.test(lastMsg)) {
      return {
        reply: isHindi
          ? `मेरा नाम छोटा डॉन है! मैं आपकी AI दोस्त हूँ, जो हिंदी और इंग्लिश दोनों में बात कर सकती है।`
          : `I'm Chota Don, your friendly voice AI assistant!`,
        isDemoMode: true,
      };
    }
    if (/joke|जोक|चुटकुला|हंसाओ|funny/i.test(lastMsg)) {
      return {
        reply: isHindi
          ? `एक प्रोग्रामर से पूछा गया: तुम्हारा सबसे बड़ा डर क्या है? उसने कहा: कोड बिना एरर के पहली बार में ही चल जाए, तो समझ नहीं आता गलती कहाँ छिपी है!`
          : `Why do programmers prefer dark mode? Because light attracts bugs!`,
        isDemoMode: true,
      };
    }
    if (/time|समय|टाइम|date|तारीख/i.test(lastMsg)) {
      const nowStr = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
      return {
        reply: isHindi ? `अभी समय हो रहा है ${nowStr}।` : `The current time is ${nowStr}.`,
        isDemoMode: true,
      };
    }

    // 3. Built-in tech & career knowledge
    const techAnswers: { test: RegExp; hi: string; en: string }[] = [
      {
        test: /\breact\b/i,
        hi: "React एक पॉपुलर JavaScript लाइब्रेरी है जिसे Meta ने बनाया है। इससे हम कंपोनेंट्स के ज़रिए तेज़ और इंटरैक्टिव वेब यूज़र इंटरफेस बनाते हैं।",
        en: "React is a popular JavaScript library by Meta for building fast, component-based user interfaces.",
      },
      {
        test: /\bnext\.?js\b/i,
        hi: "Next.js एक फुल-स्टैक React फ्रेमवर्क है जो सर्वर-साइड रेंडरिंग, App Router, और API रूट्स देता है — आपका SkillBridge AI भी इसी पर बना है!",
        en: "Next.js is a full-stack React framework with App Router, server rendering, and API routes—SkillBridge AI is built on it!",
      },
      {
        test: /\bnode\.?js\b/i,
        hi: "Node.js एक JavaScript रनटाइम है जो ब्राउज़र के बाहर सर्वर पर कोड चलाता है, जिससे हम तेज़ बैकएंड API बना सकते हैं।",
        en: "Node.js lets you run JavaScript on the server to build fast, scalable backend APIs.",
      },
      {
        test: /\bsql\b|\bpostgres/i,
        hi: "PostgreSQL एक पावरफुल रिलेशनल डेटाबेस है जो टेबल्स और SQL क्वेरीज़ के ज़रिए डेटा को सुरक्षित और तेज़ी से स्टोर करता है।",
        en: "PostgreSQL is a powerful relational database for structured data, ACID transactions, and fast indexed queries.",
      },
      {
        test: /\bpython\b/i,
        hi: "Python एक आसान और शक्तिशाली प्रोग्रामिंग भाषा है जो AI, मशीन लर्निंग, डेटा साइंस और बैकएंड डेवलपमेंट में खूब इस्तेमाल होती है।",
        en: "Python is a versatile programming language widely used for AI, machine learning, data science, and backends.",
      },
    ];

    const matchedTech = techAnswers.find((t) => t.test.test(lastMsg));
    if (matchedTech) {
      return {
        reply: isHindi ? matchedTech.hi : matchedTech.en,
        isDemoMode: true,
      };
    }

    // 4. Free live DuckDuckGo Instant Answer lookup for general questions
    try {
      const ddg = await fetch(
        `https://api.duckduckgo.com/?q=${encodeURIComponent(rawMsg)}&format=json&no_html=1&skip_disambig=1`,
        { signal: AbortSignal.timeout(4000) }
      );
      if (ddg.ok) {
        const data = (await ddg.json()) as { AbstractText?: string; Heading?: string };
        if (data.AbstractText && data.AbstractText.length > 20) {
          const summary = data.AbstractText.split(". ").slice(0, 2).join(". ") + ".";
          return {
            reply: isHindi ? `${data.Heading ? data.Heading + ": " : ""}${summary}` : summary,
            isDemoMode: true,
          };
        }
      }
    } catch {
      // Ignore network timeout
    }

    return {
      reply: isHindi
        ? `दिलचस्प सवाल है ${firstName}! मैं इसे और गहराई से समझा सकती हूँ — बस .env में अपनी Groq या OpenAI key जोड़ दीजिए ताकि मैं हर विषय पर ChatGPT की तरह पूरा जवाब दे सकूँ। वैसे आप कोडिंग या किसी टॉपिक के बारे में पूछ कर देख सकते हैं!`
        : `That's an interesting question, ${firstName}! Ask me about React, Next.js, Python, SQL, math, jokes, or add a free Groq/OpenAI key in .env for unlimited ChatGPT answers.`,
      isDemoMode: true,
    };
  };

  if (!client) return await fallbackChat();

  if (history.length === 0) {
    return {
      reply: isHindi
        ? `हाय ${firstName}! मैं छोटा डॉन हूँ। बताइए, आज मैं आपकी क्या मदद कर सकती हूँ?`
        : `Hi ${firstName}! I'm Chota Don. How can I help you today?`,
      isDemoMode: false,
    };
  }

  try {
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are Chota Don, a friendly, warm, human-like AI assistant (like ChatGPT Voice Mode) talking with ${firstName}.
- ${isHindi ? "Always reply in natural conversational Hindi (Devanagari script)." : "Reply in natural conversational English."}
- Answer any question helpfully, clearly, and concisely (under 90 words) since your response is spoken aloud.`,
        },
        ...history.map((m) => ({
          role: (m.role === "interviewer" ? "assistant" : "user") as "assistant" | "user",
          content: m.content,
        })),
      ],
    });
    const reply = completion.choices[0]?.message?.content?.trim();
    if (!reply) return await fallbackChat();
    return { reply, isDemoMode: false };
  } catch {
    return await fallbackChat();
  }
}


const RESUME_MCQ_BANK: MockTestQuestion[] = [
  {
    id: "mcq-react-1",
    skill: "React",
    question: "Why should you avoid mutating React state directly instead of using the state setter?",
    options: [
      "React relies on reference/value comparison to detect updates and trigger re-renders",
      "Direct mutation throws a syntax error in strict TypeScript",
      "State variables are stored in browser localStorage",
      "React deletes mutated objects on the next tick",
    ],
    correctIndex: 0,
    explanation: "React compares previous and next state references; mutating in place skips re-rendering.",
  },
  {
    id: "mcq-ts-1",
    skill: "TypeScript",
    question: "What is the key difference between `unknown` and `any` in TypeScript?",
    options: [
      "`unknown` requires type narrowing before you can access properties or call methods",
      "`any` is checked at runtime whereas `unknown` is erased",
      "`unknown` only accepts primitive values",
      "There is no difference; they are aliases",
    ],
    correctIndex: 0,
    explanation: "`unknown` is type-safe and forces narrowing, while `any` disables type checking.",
  },
  {
    id: "mcq-node-1",
    skill: "Node.js",
    question: "How does Node.js handle thousands of concurrent I/O requests on a single thread?",
    options: [
      "Using non-blocking async I/O and the event loop",
      "Spawning a new OS thread for every HTTP request",
      "Pausing execution until each database query finishes",
      "Running all JavaScript inside Web Workers",
    ],
    correctIndex: 0,
    explanation: "Node.js delegates I/O to the OS/libuv and processes callbacks via the event loop.",
  },
  {
    id: "mcq-sql-1",
    skill: "PostgreSQL",
    question: "Which PostgreSQL command lets you inspect whether a query uses an index or a sequential scan?",
    options: ["EXPLAIN ANALYZE", "SHOW TABLES", "DESCRIBE QUERY", "CHECK INDEX"],
    correctIndex: 0,
    explanation: "`EXPLAIN ANALYZE` executes the query and prints the actual execution plan and timing.",
  },
  {
    id: "mcq-api-1",
    skill: "REST APIs",
    question: "Which HTTP status code is most appropriate when a request fails validation on the client payload?",
    options: ["400 Bad Request", "500 Internal Server Error", "204 No Content", "302 Found"],
    correctIndex: 0,
    explanation: "4xx codes represent client errors; 400 indicates malformed or invalid input data.",
  },
  {
    id: "mcq-python-1",
    skill: "Python",
    question: "What is the average-case time complexity of looking up a key in a Python `dict`?",
    options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
    correctIndex: 0,
    explanation: "Python dictionaries are implemented as hash tables, giving O(1) average lookup.",
  },
  {
    id: "mcq-docker-1",
    skill: "Docker",
    question: "What is the main advantage of multi-stage Docker builds for production images?",
    options: [
      "Keeps final images small by excluding build tools and dev dependencies",
      "Automatically deploys containers to Kubernetes",
      "Replaces the need for a reverse proxy",
      "Runs containers without a Linux kernel",
    ],
    correctIndex: 0,
    explanation: "Multi-stage builds copy only runtime artifacts into a minimal final image.",
  },
  {
    id: "mcq-dsa-1",
    skill: "Data Structures",
    question: "Which data structure is best suited for Breadth-First Search (BFS) on a graph?",
    options: ["Queue", "Stack", "Min-Heap", "Trie"],
    correctIndex: 0,
    explanation: "BFS explores nodes level by level using a FIFO queue.",
  },
];

export async function generateResumeMockTestWithAI(
  skills: string[],
  roleTitle = "Software Engineer"
): Promise<MockTestQuestion[]> {
  const cleanSkills = skills.filter(Boolean).slice(0, 8);
  const client = getOpenAIClient();

  if (client && cleanSkills.length > 0) {
    try {
      const completion = await client.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              'Generate 5 practical multiple-choice technical mock test questions tailored to the candidate\'s resume skills. Return strict JSON: { "questions": [{ "id": string, "skill": string, "question": string, "options": [string, string, string, string], "correctIndex": number, "explanation": string }] }.',
          },
          {
            role: "user",
            content: `Target Role: ${roleTitle}\nResume Skills: ${cleanSkills.join(", ")}`,
          },
        ],
      });
      const content = completion.choices[0]?.message?.content;
      if (content) {
        const parsed = JSON.parse(content) as { questions?: MockTestQuestion[] };
        if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
          return parsed.questions.slice(0, 5);
        }
      }
    } catch {
      // Fallback to matched MCQ bank below
    }
  }

  const lower = cleanSkills.map((s) => s.toLowerCase());
  const matched = RESUME_MCQ_BANK.filter((q) =>
    lower.some((s) => s.includes(q.skill.toLowerCase()) || q.skill.toLowerCase().includes(s))
  );
  const remaining = RESUME_MCQ_BANK.filter((q) => !matched.includes(q));
  return [...matched, ...remaining].slice(0, 5);
}
