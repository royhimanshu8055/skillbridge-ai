import { isDatabaseAvailable, prisma } from "@/lib/prisma";

export const DEMO_OPPORTUNITIES = [
  {
    id: "demo-opp-1",
    title: "Software Development Engineer - 1 (Full Stack)",
    type: "FULL_TIME" as const,
    workMode: "HYBRID" as const,
    location: "Bengaluru, India",
    stipendOrSalary: "₹18 - 24 LPA",
    minCgpa: 7.5,
    eligibleBranches: ["CSE", "IT", "ECE"],
    requiredSkills: ["TypeScript", "React", "Node.js", "PostgreSQL", "System Design", "Redis"],
    description: "Join Razorpay's core checkout & merchant dashboard engineering team.",
    deadline: new Date(Date.now() + 12 * 86400000),
    status: "OPEN" as const,
    company: { id: "c1", name: "Razorpay", industry: "Fintech", location: "Bengaluru", logoColor: "#2563eb" },
  },
  {
    id: "demo-opp-2",
    title: "Backend Engineering Intern",
    type: "INTERNSHIP" as const,
    workMode: "REMOTE" as const,
    location: "Remote (India)",
    stipendOrSalary: "₹75,000 / month",
    minCgpa: 7.0,
    eligibleBranches: ["CSE", "IT"],
    requiredSkills: ["Java", "Node.js", "PostgreSQL", "Docker", "REST APIs", "Kubernetes"],
    description: "Work with Atlassian's cloud platform team on microservices observability.",
    deadline: new Date(Date.now() + 8 * 86400000),
    status: "OPEN" as const,
    company: { id: "c2", name: "Atlassian", industry: "Enterprise SaaS", location: "Bengaluru", logoColor: "#0052cc" },
  },
  {
    id: "demo-opp-3",
    title: "Product Engineering Intern (Frontend)",
    type: "INTERNSHIP" as const,
    workMode: "ONSITE" as const,
    location: "Bengaluru, India",
    stipendOrSalary: "₹65,000 / month",
    minCgpa: 7.0,
    eligibleBranches: ["CSE", "IT", "ECE"],
    requiredSkills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "GraphQL"],
    description: "Craft fluid, high-craft web interfaces and design system components for CRED.",
    deadline: new Date(Date.now() + 18 * 86400000),
    status: "OPEN" as const,
    company: { id: "c3", name: "CRED", industry: "Consumer Fintech", location: "Bengaluru", logoColor: "#18181b" },
  },
  {
    id: "demo-opp-4",
    title: "Applied AI & Data Engineering Intern",
    type: "INTERNSHIP" as const,
    workMode: "HYBRID" as const,
    location: "Bengaluru, India",
    stipendOrSalary: "₹55,000 / month",
    minCgpa: 7.5,
    eligibleBranches: ["CSE", "IT"],
    requiredSkills: ["Python", "SQL", "FastAPI", "Machine Learning", "Docker"],
    description: "Develop real-time ETA prediction features and LLM-powered support workflows.",
    deadline: new Date(Date.now() + 10 * 86400000),
    status: "OPEN" as const,
    company: { id: "c5", name: "Swiggy", industry: "Consumer Tech", location: "Bengaluru", logoColor: "#ea580c" },
  },
];

export async function getStudentDashboardData(userId: string) {
  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    return getDemoFallbackData(userId);
  }

  try {
    const [profile, latestResume, opportunities, applications, roadmaps, interviews, notifications, activities] =
      await Promise.all([
        prisma.studentProfile.findUnique({ where: { userId } }),
        prisma.resumeAnalysis.findFirst({ where: { userId }, orderBy: { createdAt: "desc" } }),
        prisma.opportunity.findMany({
          where: { status: "OPEN" },
          include: { company: true },
          orderBy: { deadline: "asc" },
        }),
        prisma.application.findMany({
          where: { userId },
          include: { opportunity: { include: { company: true } } },
          orderBy: { appliedAt: "desc" },
        }),
        prisma.learningRoadmap.findMany({
          where: { userId },
          include: { milestones: { orderBy: { order: "asc" } } },
          orderBy: { createdAt: "desc" },
        }),
        prisma.interviewSession.findMany({
          where: { userId },
          orderBy: { createdAt: "desc" },
        }),
        prisma.notification.findMany({
          where: { userId },
          orderBy: { createdAt: "desc" },
          take: 10,
        }),
        prisma.activityLog.findMany({
          where: { userId },
          orderBy: { createdAt: "desc" },
          take: 8,
        }),
      ]);

    return {
      isDbOffline: false,
      profile,
      latestResume,
      opportunities,
      applications,
      roadmaps,
      interviews,
      notifications,
      activities,
    };
  } catch {
    return getDemoFallbackData(userId);
  }
}

function getDemoFallbackData(userId: string) {
  const isSeededDemo = userId === "demo-student-1";
  return {
    isDbOffline: true,
    profile: isSeededDemo
      ? {
          id: "demo-profile",
          userId,
          rollNumber: "21CS1042",
          branch: "CSE",
          semester: 8,
          graduationYear: 2026,
          cgpa: 8.74,
          phone: "+91 98765 43210",
          location: "Bengaluru, India",
          bio: "Final-year B.Tech CSE student passionate about distributed systems and full-stack TypeScript.",
          skills: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Python", "Docker", "Data Structures"],
          targetRoles: ["Full Stack Engineer", "Backend Engineer"],
          githubUrl: "https://github.com/aarav-sharma-dev",
          linkedinUrl: "https://linkedin.com/in/aarav-sharma-dev",
          portfolioUrl: "https://aaravsharma.dev",
          profileCompletion: 92,
          careerReadinessScore: 81,
          updatedAt: new Date(),
        }
      : {
          id: "empty-profile",
          userId,
          rollNumber: "",
          branch: "",
          semester: 7,
          graduationYear: 2026,
          cgpa: 0,
          phone: "",
          location: "",
          bio: "",
          skills: [],
          targetRoles: [],
          githubUrl: "",
          linkedinUrl: "",
          portfolioUrl: "",
          profileCompletion: 15,
          careerReadinessScore: 20,
          updatedAt: new Date(),
        },
      latestResume: {
        id: "demo-resume-1",
        userId,
        fileName: "Aarav_Sharma_Resume_2026.pdf",
        fileSize: 214500,
        rawText: "Aarav Sharma | B.Tech CSE | TypeScript, React, Next.js, Node.js, PostgreSQL, Python, Docker",
        atsScore: 84,
        overallScore: 82,
        summary: "Strong full-stack engineering profile. Add Redis & System Design depth to boost SDE-1 shortlisting.",
        parsedData: {
          name: "Aarav Sharma",
          education: ["B.Tech CSE, NIT Bengaluru (CGPA 8.74)"],
          skills: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Python", "Docker"],
          projects: ["Distributed Task Queue", "Campus Connect Portal"],
          experience: ["Software Engineering Intern at FinStack"],
        },
        skillGaps: [
          { skill: "Redis & Caching", priority: "High", reason: "Required for SDE-1 backend roles" },
          { skill: "System Design", priority: "High", reason: "Key technical interview topic" },
        ],
        strengths: ["Strong TypeScript + Next.js stack", "8.74 CGPA"],
        suggestions: ["Quantify latency & throughput metrics in project bullets."],
        isDemoMode: true,
        createdAt: new Date(),
      },
      opportunities: DEMO_OPPORTUNITIES,
      applications: [
        {
          id: "demo-app-1",
          userId,
          opportunityId: "demo-opp-1",
          status: "SHORTLISTED" as const,
          matchScore: 84,
          coverNote: "Built full-stack payment workflows.",
          appliedAt: new Date(Date.now() - 3 * 86400000),
          updatedAt: new Date(),
          opportunity: DEMO_OPPORTUNITIES[0],
        },
      ],
      roadmaps: [
        {
          id: "demo-roadmap-1",
          userId,
          targetRole: "Full Stack SDE-1",
          currentLevel: "Intermediate",
          estimatedWeeks: 6,
          progress: 33,
          isDemoMode: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          milestones: [
            { id: "m1", roadmapId: "demo-roadmap-1", weekNumber: 1, title: "Advanced TypeScript & API Design", description: "Zod validation and REST contracts.", skills: ["TypeScript", "Zod"], resources: [{ title: "TypeScript Deep Dive", type: "Docs" }], completed: true, order: 1 },
            { id: "m2", roadmapId: "demo-roadmap-1", weekNumber: 2, title: "PostgreSQL Indexing & Optimization", description: "B-Tree indexes & EXPLAIN ANALYZE.", skills: ["PostgreSQL", "SQL"], resources: [{ title: "Use The Index, Luke", type: "Guide" }], completed: true, order: 2 },
            { id: "m3", roadmapId: "demo-roadmap-1", weekNumber: 3, title: "Redis Caching & Async Queues", description: "Cache-aside patterns and job queues.", skills: ["Redis", "BullMQ"], resources: [{ title: "Redis University", type: "Course" }], completed: false, order: 3 },
            { id: "m4", roadmapId: "demo-roadmap-1", weekNumber: 4, title: "System Design Fundamentals", description: "Load balancers, sharding, and caching.", skills: ["System Design"], resources: [{ title: "System Design Primer", type: "GitHub" }], completed: false, order: 4 },
          ],
        },
      ],
      interviews: [
        {
          id: "demo-int-1",
          userId,
          roleTitle: "Full Stack SDE-1",
          difficulty: "Medium",
          mode: "TECHNICAL" as const,
          questions: [],
          answers: [],
          feedback: { summary: "Strong architectural clarity." },
          overallScore: 84,
          status: "COMPLETED",
          isDemoMode: true,
          createdAt: new Date(Date.now() - 2 * 86400000),
          completedAt: new Date(),
        },
      ],
      notifications: [
        { id: "n1", userId, title: "Shortlisted at Razorpay!", message: "Your SDE-1 application has been shortlisted.", type: "SUCCESS", read: false, link: "/dashboard/applications", createdAt: new Date() },
        { id: "n2", userId, title: "Deadline Approaching", message: "Atlassian Backend Intern closes in 8 days.", type: "WARNING", read: false, link: "/dashboard/opportunities", createdAt: new Date() },
      ],
      activities: [
        { id: "a1", userId, action: "Completed AI Mock Interview", details: "Full Stack SDE-1 (84%)", createdAt: new Date() },
        { id: "a2", userId, action: "Analyzed Resume PDF", details: "ATS Score: 84/100", createdAt: new Date() },
      ],
  };
}
