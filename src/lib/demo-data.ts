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
  {
    id: "demo-opp-5",
    title: "Software Engineer - Cloud & Search",
    type: "FULL_TIME" as const,
    workMode: "HYBRID" as const,
    location: "Bengaluru / Hyderabad, India",
    stipendOrSalary: "₹28 - 40 LPA",
    minCgpa: 7.5,
    eligibleBranches: ["CSE", "IT", "ECE"],
    requiredSkills: ["Python", "C++", "Java", "Data Structures", "Algorithms", "System Design", "Kubernetes"],
    description: "Build high-scale distributed backend services and developer tooling at Google India.",
    deadline: new Date(Date.now() + 15 * 86400000),
    status: "OPEN" as const,
    company: { id: "c6", name: "Google", industry: "Cloud & AI", location: "Bengaluru", logoColor: "#4285F4" },
  },
  {
    id: "demo-opp-6",
    title: "TCS Prime - Digital & Full Stack Engineer",
    type: "FULL_TIME" as const,
    workMode: "ONSITE" as const,
    location: "Mumbai / Pune / Noida, India",
    stipendOrSalary: "₹9 - 11.5 LPA",
    minCgpa: 6.5,
    eligibleBranches: ["CSE", "IT", "ECE", "EEE"],
    requiredSkills: ["Java", "React", "SQL", "Spring Boot", "REST APIs", "Git"],
    description: "Deliver enterprise cloud modernization and full-stack web platforms for global clients at TCS.",
    deadline: new Date(Date.now() + 20 * 86400000),
    status: "OPEN" as const,
    company: { id: "c7", name: "TCS", industry: "IT Services", location: "Mumbai", logoColor: "#1d4ed8" },
  },
  {
    id: "demo-opp-7",
    title: "Software Development Engineer - Airtel Digital",
    type: "FULL_TIME" as const,
    workMode: "HYBRID" as const,
    location: "Gurugram, Haryana",
    stipendOrSalary: "₹14 - 18 LPA",
    minCgpa: 7.0,
    eligibleBranches: ["CSE", "IT", "ECE"],
    requiredSkills: ["Node.js", "React", "TypeScript", "PostgreSQL", "Docker", "AWS"],
    description: "Power Airtel Thanks app, payments, and telecom scale microservices serving 350M+ users.",
    deadline: new Date(Date.now() + 14 * 86400000),
    status: "OPEN" as const,
    company: { id: "c8", name: "Airtel", industry: "Telecom & Digital", location: "Gurugram", logoColor: "#e11d48" },
  },
  {
    id: "demo-opp-8",
    title: "Software Engineer (SDE-1) - Azure & AI",
    type: "FULL_TIME" as const,
    workMode: "HYBRID" as const,
    location: "Hyderabad / Bengaluru, India",
    stipendOrSalary: "₹26 - 36 LPA",
    minCgpa: 7.5,
    eligibleBranches: ["CSE", "IT", "ECE"],
    requiredSkills: ["TypeScript", "C#", "React", "Azure", "System Design", "SQL"],
    description: "Design scalable cloud experiences and AI copilots on Microsoft Azure.",
    deadline: new Date(Date.now() + 16 * 86400000),
    status: "OPEN" as const,
    company: { id: "c9", name: "Microsoft", industry: "Enterprise Cloud", location: "Hyderabad", logoColor: "#0284c7" },
  },
  {
    id: "demo-opp-9",
    title: "SDE-1 E-Commerce & Supply Chain",
    type: "FULL_TIME" as const,
    workMode: "HYBRID" as const,
    location: "Bengaluru, India",
    stipendOrSalary: "₹20 - 28 LPA",
    minCgpa: 7.0,
    eligibleBranches: ["CSE", "IT"],
    requiredSkills: ["Java", "React", "Redis", "MySQL", "Microservices", "Data Structures"],
    description: "Build low-latency checkout, inventory, and fulfillment systems at Flipkart.",
    deadline: new Date(Date.now() + 19 * 86400000),
    status: "OPEN" as const,
    company: { id: "c10", name: "Flipkart", industry: "E-Commerce", location: "Bengaluru", logoColor: "#2563eb" },
  },
  {
    id: "demo-opp-10",
    title: "Specialist Programmer - Infosys",
    type: "FULL_TIME" as const,
    workMode: "HYBRID" as const,
    location: "Bengaluru / Pune, India",
    stipendOrSalary: "₹9.5 - 12 LPA",
    minCgpa: 6.5,
    eligibleBranches: ["CSE", "IT", "ECE"],
    requiredSkills: ["Python", "React", "Node.js", "PostgreSQL", "Docker", "Algorithms"],
    description: "Work in Infosys's specialist engineering unit on full-stack cloud-native solutions.",
    deadline: new Date(Date.now() + 24 * 86400000),
    status: "OPEN" as const,
    company: { id: "c11", name: "Infosys", industry: "IT Consulting", location: "Bengaluru", logoColor: "#0369a1" },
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
      latestResume: isSeededDemo
        ? {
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
          }
        : null,
      opportunities: DEMO_OPPORTUNITIES,
      applications: isSeededDemo
        ? [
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
          ]
        : [],
      roadmaps: [],
      interviews: isSeededDemo
        ? [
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
          ]
        : [],
      notifications: isSeededDemo
        ? [
            { id: "n1", userId, title: "Shortlisted at Razorpay!", message: "Your SDE-1 application has been shortlisted.", type: "SUCCESS", read: false, link: "/dashboard/applications", createdAt: new Date() },
            { id: "n2", userId, title: "Deadline Approaching", message: "Atlassian Backend Intern closes in 8 days.", type: "WARNING", read: false, link: "/dashboard/opportunities", createdAt: new Date() },
          ]
        : [],
      activities: isSeededDemo
        ? [
            { id: "a1", userId, action: "Completed AI Mock Interview", details: "Full Stack SDE-1 (84%)", createdAt: new Date() },
            { id: "a2", userId, action: "Analyzed Resume PDF", details: "ATS Score: 84/100", createdAt: new Date() },
          ]
        : [],
  };
}
