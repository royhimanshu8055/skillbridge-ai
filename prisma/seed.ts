import { PrismaClient, Role, OpportunityType, WorkMode, OpportunityStatus, ApplicationStatus, InterviewMode } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding SkillBridge AI database...");

  const passwordHash = await bcrypt.hash("Password@123", 10);

  const nitb = await prisma.college.upsert({
    where: { code: "NITB" },
    update: {},
    create: {
      name: "National Institute of Technology, Bengaluru",
      code: "NITB",
      domain: "nitb.edu.in",
      location: "Bengaluru, India",
    },
  });

  const iiitp = await prisma.college.upsert({
    where: { code: "IIITP" },
    update: {},
    create: {
      name: "Indian Institute of Information Technology, Pune",
      code: "IIITP",
      domain: "iiitp.edu.in",
      location: "Pune, India",
    },
  });

  const studentUser = await prisma.user.upsert({
    where: { email: "aarav.sharma@nitb.edu.in" },
    update: {},
    create: {
      name: "Aarav Sharma",
      email: "aarav.sharma@nitb.edu.in",
      passwordHash,
      role: Role.STUDENT,
      collegeId: nitb.id,
      studentProfile: {
        create: {
          rollNumber: "21CS1042",
          branch: "CSE",
          semester: 8,
          graduationYear: 2026,
          cgpa: 8.74,
          phone: "+91 98765 43210",
          location: "Bengaluru, India",
          bio: "Final-year B.Tech CSE student passionate about distributed systems, full-stack TypeScript, and applied AI.",
          skills: [
            "TypeScript",
            "React",
            "Next.js",
            "Node.js",
            "PostgreSQL",
            "Python",
            "Docker",
            "Data Structures",
          ],
          targetRoles: ["Full Stack Engineer", "Backend Engineer", "SDE-1"],
          githubUrl: "https://github.com/aarav-sharma-dev",
          linkedinUrl: "https://linkedin.com/in/aarav-sharma-dev",
          portfolioUrl: "https://aaravsharma.dev",
          profileCompletion: 92,
          careerReadinessScore: 81,
        },
      },
    },
  });

  const extraStudents = [
    { name: "Priya Nair", email: "priya.nair@nitb.edu.in", roll: "21CS1018", branch: "CSE", cgpa: 9.12, skills: ["Python", "PyTorch", "FastAPI", "SQL", "Docker"], readiness: 88 },
    { name: "Rohan Verma", email: "rohan.verma@nitb.edu.in", roll: "21IT1055", branch: "IT", cgpa: 8.15, skills: ["Java", "Spring Boot", "MySQL", "AWS", "React"], readiness: 76 },
    { name: "Ananya Iyer", email: "ananya.iyer@nitb.edu.in", roll: "21EC1029", branch: "ECE", cgpa: 8.45, skills: ["C++", "Python", "Embedded Systems", "SQL"], readiness: 71 },
    { name: "Kabir Mehta", email: "kabir.mehta@iiitp.edu.in", roll: "21CS2011", branch: "CSE", cgpa: 7.85, skills: ["JavaScript", "React", "Express", "MongoDB"], readiness: 68 },
  ];

  for (const s of extraStudents) {
    await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        name: s.name,
        email: s.email,
        passwordHash,
        role: Role.STUDENT,
        collegeId: s.email.includes("nitb") ? nitb.id : iiitp.id,
        studentProfile: {
          create: {
            rollNumber: s.roll,
            branch: s.branch,
            semester: 8,
            graduationYear: 2026,
            cgpa: s.cgpa,
            skills: s.skills,
            targetRoles: ["Software Engineer"],
            profileCompletion: 84,
            careerReadinessScore: s.readiness,
          },
        },
      },
    });
  }

  await prisma.user.upsert({
    where: { email: "officer@nitb.edu.in" },
    update: {},
    create: {
      name: "Dr. Meera Krishnan",
      email: "officer@nitb.edu.in",
      passwordHash,
      role: Role.OFFICER,
      collegeId: nitb.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@skillbridge.ai" },
    update: {},
    create: {
      name: "Vikramaditya Rao",
      email: "admin@skillbridge.ai",
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const existingCompanies = await prisma.company.count();
  if (existingCompanies === 0) {
    const companies = await Promise.all([
      prisma.company.create({
        data: {
          name: "Razorpay",
          industry: "Fintech",
          website: "https://razorpay.com",
          location: "Bengaluru",
          description: "Payments and banking infrastructure for modern businesses.",
          logoColor: "#2563eb",
          collegeId: nitb.id,
        },
      }),
      prisma.company.create({
        data: {
          name: "Atlassian",
          industry: "Enterprise SaaS",
          website: "https://atlassian.com",
          location: "Bengaluru / Remote",
          description: "Collaboration and developer productivity software.",
          logoColor: "#0052cc",
          collegeId: nitb.id,
        },
      }),
      prisma.company.create({
        data: {
          name: "CRED",
          industry: "Consumer Fintech",
          website: "https://cred.club",
          location: "Bengaluru",
          description: "High-trust financial products and rewards platform.",
          logoColor: "#18181b",
          collegeId: nitb.id,
        },
      }),
      prisma.company.create({
        data: {
          name: "Zoho Corp",
          industry: "Cloud Software",
          website: "https://zoho.com",
          location: "Chennai",
          description: "Comprehensive suite of cloud business applications.",
          logoColor: "#dc2626",
          collegeId: nitb.id,
        },
      }),
      prisma.company.create({
        data: {
          name: "Swiggy",
          industry: "Consumer Tech",
          website: "https://swiggy.com",
          location: "Bengaluru",
          description: "On-demand convenience and logistics platform.",
          logoColor: "#ea580c",
          collegeId: nitb.id,
        },
      }),
      prisma.company.create({
        data: {
          name: "Google",
          industry: "Cloud & AI",
          website: "https://careers.google.com",
          location: "Bengaluru",
          description: "Global search, cloud, Android, and AI platform.",
          logoColor: "#4285F4",
          collegeId: nitb.id,
        },
      }),
      prisma.company.create({
        data: {
          name: "TCS",
          industry: "IT Services",
          website: "https://tcs.com",
          location: "Mumbai",
          description: "Enterprise IT services, consulting, and digital transformation.",
          logoColor: "#1d4ed8",
          collegeId: nitb.id,
        },
      }),
      prisma.company.create({
        data: {
          name: "Airtel",
          industry: "Telecom & Digital",
          website: "https://airtel.in",
          location: "Gurugram",
          description: "Leading telecom, digital payments, and cloud connectivity provider.",
          logoColor: "#e11d48",
          collegeId: nitb.id,
        },
      }),
      prisma.company.create({
        data: {
          name: "Microsoft",
          industry: "Enterprise Cloud",
          website: "https://careers.microsoft.com",
          location: "Hyderabad",
          description: "Cloud computing, productivity software, and AI.",
          logoColor: "#0284c7",
          collegeId: nitb.id,
        },
      }),
      prisma.company.create({
        data: {
          name: "Infosys",
          industry: "IT Consulting",
          website: "https://infosys.com",
          location: "Bengaluru",
          description: "Next-generation digital services and consulting.",
          logoColor: "#0369a1",
          collegeId: nitb.id,
        },
      }),
    ]);

    const daysFromNow = (d: number) => new Date(Date.now() + d * 86400000);

    const opps = await Promise.all([
      prisma.opportunity.create({
        data: {
          title: "Software Development Engineer - 1 (Full Stack)",
          companyId: companies[0].id,
          type: OpportunityType.FULL_TIME,
          workMode: WorkMode.HYBRID,
          location: "Bengaluru, India",
          stipendOrSalary: "₹18 - 24 LPA",
          minCgpa: 7.5,
          eligibleBranches: ["CSE", "IT", "ECE"],
          requiredSkills: ["TypeScript", "React", "Node.js", "PostgreSQL", "System Design", "Redis"],
          description: "Join Razorpay's core checkout & merchant dashboard engineering team building high-throughput, low-latency payment experiences.",
          deadline: daysFromNow(12),
          status: OpportunityStatus.OPEN,
          collegeId: nitb.id,
        },
      }),
      prisma.opportunity.create({
        data: {
          title: "Backend Engineering Intern",
          companyId: companies[1].id,
          type: OpportunityType.INTERNSHIP,
          workMode: WorkMode.REMOTE,
          location: "Remote (India)",
          stipendOrSalary: "₹75,000 / month",
          minCgpa: 7.0,
          eligibleBranches: ["CSE", "IT"],
          requiredSkills: ["Java", "Node.js", "PostgreSQL", "Docker", "REST APIs", "Kubernetes"],
          description: "Work with Atlassian's cloud platform team on microservices observability, API gateways, and distributed caching.",
          deadline: daysFromNow(8),
          status: OpportunityStatus.OPEN,
          collegeId: nitb.id,
        },
      }),
      prisma.opportunity.create({
        data: {
          title: "Product Engineering Intern (Frontend)",
          companyId: companies[2].id,
          type: OpportunityType.INTERNSHIP,
          workMode: WorkMode.ONSITE,
          location: "Bengaluru, India",
          stipendOrSalary: "₹65,000 / month",
          minCgpa: 7.0,
          eligibleBranches: ["CSE", "IT", "ECE"],
          requiredSkills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "GraphQL"],
          description: "Craft fluid, high-craft web interfaces and design system components for CRED's web platforms.",
          deadline: daysFromNow(18),
          status: OpportunityStatus.OPEN,
          collegeId: nitb.id,
        },
      }),
      prisma.opportunity.create({
        data: {
          title: "Associate Software Engineer",
          companyId: companies[3].id,
          type: OpportunityType.FULL_TIME,
          workMode: WorkMode.ONSITE,
          location: "Chennai, India",
          stipendOrSalary: "₹10 - 14 LPA",
          minCgpa: 6.5,
          eligibleBranches: ["CSE", "IT", "ECE", "EEE"],
          requiredSkills: ["Java", "Data Structures", "SQL", "JavaScript", "OOP"],
          description: "Build scalable SaaS modules across CRM, Analytics, and Workplace suites at Zoho.",
          deadline: daysFromNow(21),
          status: OpportunityStatus.OPEN,
          collegeId: nitb.id,
        },
      }),
      prisma.opportunity.create({
        data: {
          title: "Applied AI & Data Engineering Intern",
          companyId: companies[4].id,
          type: OpportunityType.INTERNSHIP,
          workMode: WorkMode.HYBRID,
          location: "Bengaluru, India",
          stipendOrSalary: "₹55,000 / month",
          minCgpa: 7.5,
          eligibleBranches: ["CSE", "IT"],
          requiredSkills: ["Python", "SQL", "FastAPI", "Machine Learning", "Docker"],
          description: "Develop real-time ETA prediction features and LLM-powered support workflows.",
          deadline: daysFromNow(10),
          status: OpportunityStatus.OPEN,
          collegeId: nitb.id,
        },
      }),
      prisma.opportunity.create({
        data: {
          title: "Software Engineer - Cloud & Search",
          companyId: companies[5].id,
          type: OpportunityType.FULL_TIME,
          workMode: WorkMode.HYBRID,
          location: "Bengaluru / Hyderabad, India",
          stipendOrSalary: "₹28 - 40 LPA",
          minCgpa: 7.5,
          eligibleBranches: ["CSE", "IT", "ECE"],
          requiredSkills: ["Python", "C++", "Java", "Data Structures", "Algorithms", "System Design", "Kubernetes"],
          description: "Build high-scale distributed backend services and developer tooling at Google India.",
          deadline: daysFromNow(15),
          status: OpportunityStatus.OPEN,
          collegeId: nitb.id,
        },
      }),
      prisma.opportunity.create({
        data: {
          title: "TCS Prime - Digital & Full Stack Engineer",
          companyId: companies[6].id,
          type: OpportunityType.FULL_TIME,
          workMode: WorkMode.ONSITE,
          location: "Mumbai / Pune / Noida, India",
          stipendOrSalary: "₹9 - 11.5 LPA",
          minCgpa: 6.5,
          eligibleBranches: ["CSE", "IT", "ECE", "EEE"],
          requiredSkills: ["Java", "React", "SQL", "Spring Boot", "REST APIs", "Git"],
          description: "Deliver enterprise cloud modernization and full-stack web platforms at TCS.",
          deadline: daysFromNow(20),
          status: OpportunityStatus.OPEN,
          collegeId: nitb.id,
        },
      }),
      prisma.opportunity.create({
        data: {
          title: "Software Development Engineer - Airtel Digital",
          companyId: companies[7].id,
          type: OpportunityType.FULL_TIME,
          workMode: WorkMode.HYBRID,
          location: "Gurugram, Haryana",
          stipendOrSalary: "₹14 - 18 LPA",
          minCgpa: 7.0,
          eligibleBranches: ["CSE", "IT", "ECE"],
          requiredSkills: ["Node.js", "React", "TypeScript", "PostgreSQL", "Docker", "AWS"],
          description: "Power Airtel Thanks app, payments, and telecom scale microservices.",
          deadline: daysFromNow(14),
          status: OpportunityStatus.OPEN,
          collegeId: nitb.id,
        },
      }),
      prisma.opportunity.create({
        data: {
          title: "Software Engineer (SDE-1) - Azure & AI",
          companyId: companies[8].id,
          type: OpportunityType.FULL_TIME,
          workMode: WorkMode.HYBRID,
          location: "Hyderabad / Bengaluru, India",
          stipendOrSalary: "₹26 - 36 LPA",
          minCgpa: 7.5,
          eligibleBranches: ["CSE", "IT", "ECE"],
          requiredSkills: ["TypeScript", "C#", "React", "Azure", "System Design", "SQL"],
          description: "Design scalable cloud experiences and AI copilots on Microsoft Azure.",
          deadline: daysFromNow(16),
          status: OpportunityStatus.OPEN,
          collegeId: nitb.id,
        },
      }),
      prisma.opportunity.create({
        data: {
          title: "Specialist Programmer - Infosys",
          companyId: companies[9].id,
          type: OpportunityType.FULL_TIME,
          workMode: WorkMode.HYBRID,
          location: "Bengaluru / Pune, India",
          stipendOrSalary: "₹9.5 - 12 LPA",
          minCgpa: 6.5,
          eligibleBranches: ["CSE", "IT", "ECE"],
          requiredSkills: ["Python", "React", "Node.js", "PostgreSQL", "Docker", "Algorithms"],
          description: "Work in Infosys's specialist engineering unit on full-stack cloud-native solutions.",
          deadline: daysFromNow(24),
          status: OpportunityStatus.OPEN,
          collegeId: nitb.id,
        },
      }),
    ]);

    await prisma.application.createMany({
      data: [
        {
          userId: studentUser.id,
          opportunityId: opps[0].id,
          status: ApplicationStatus.SHORTLISTED,
          matchScore: 84,
          coverNote: "Built full-stack payment-like workflows using Next.js, PostgreSQL, and TypeScript.",
        },
        {
          userId: studentUser.id,
          opportunityId: opps[2].id,
          status: ApplicationStatus.INTERVIEWING,
          matchScore: 88,
          coverNote: "Strong React, Next.js, and Tailwind design system experience.",
        },
      ],
    });
  }

  const existingResume = await prisma.resumeAnalysis.count({ where: { userId: studentUser.id } });
  if (existingResume === 0) {
    await prisma.resumeAnalysis.create({
      data: {
        userId: studentUser.id,
        fileName: "Aarav_Sharma_Resume_2026.pdf",
        fileSize: 214500,
        rawText: "Aarav Sharma | B.Tech CSE, NIT Bengaluru (CGPA 8.74) | Skills: TypeScript, React, Next.js, Node.js, PostgreSQL, Python, Docker, DSA | Projects: Distributed Task Queue, Real-time Campus Portal | Internships: Web Engineering Intern at FinStack.",
        atsScore: 84,
        overallScore: 82,
        summary: "Strong full-stack engineering profile with solid TypeScript, React, and backend fundamentals. Adding quantified latency/scale metrics and Redis/System Design depth will boost SDE-1 shortlisting.",
        isDemoMode: true,
        parsedData: {
          name: "Aarav Sharma",
          education: ["B.Tech in Computer Science & Engineering, NIT Bengaluru (2022–2026) — CGPA 8.74"],
          skills: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Python", "Docker", "Data Structures"],
          projects: [
            "Distributed Task Queue — Built fault-tolerant worker queue in Node.js & PostgreSQL",
            "Campus Connect Portal — Full-stack Next.js & Tailwind app serving 800+ students",
          ],
          experience: ["Software Engineering Intern at FinStack (May 2025 – Jul 2025)"],
        },
        skillGaps: [
          { skill: "Redis & Caching", priority: "High", reason: "Frequently required for SDE-1 backend & fintech roles" },
          { skill: "System Design", priority: "High", reason: "Key differentiator in technical interviews" },
          { skill: "CI/CD & Kubernetes", priority: "Medium", reason: "Strengthens production deployment readiness" },
        ],
        strengths: [
          "Strong modern TypeScript + Next.js + PostgreSQL stack",
          "High academic consistency (8.74 CGPA)",
          "Relevant internship and production-style project experience",
        ],
        suggestions: [
          "Quantify project impact with concrete metrics (e.g., p95 latency, throughput, user count).",
          "Add a dedicated System Design & Architecture section or highlight caching strategies.",
          "Include links to live deployments and GitHub repositories with clean READMEs.",
        ],
      },
    });
  }

  const existingRoadmap = await prisma.learningRoadmap.count({ where: { userId: studentUser.id } });
  if (existingRoadmap === 0) {
    await prisma.learningRoadmap.create({
      data: {
        userId: studentUser.id,
        targetRole: "Full Stack SDE-1",
        currentLevel: "Intermediate",
        estimatedWeeks: 6,
        progress: 33,
        isDemoMode: true,
        milestones: {
          create: [
            {
              weekNumber: 1,
              title: "Advanced TypeScript & API Design",
              description: "Master Zod validation, error boundaries, rate limiting, and clean REST contracts.",
              skills: ["TypeScript", "Zod", "REST APIs"],
              resources: [
                { title: "TypeScript Deep Dive", type: "Docs" },
                { title: "REST API Best Practices", type: "Article" },
              ],
              completed: true,
              order: 1,
            },
            {
              weekNumber: 2,
              title: "PostgreSQL Indexing & Query Optimization",
              description: "Understand B-Tree indexes, EXPLAIN ANALYZE, connection pooling, and transactions.",
              skills: ["PostgreSQL", "SQL", "Prisma"],
              resources: [
                { title: "Use The Index, Luke", type: "Guide" },
                { title: "Prisma Performance Tips", type: "Docs" },
              ],
              completed: true,
              order: 2,
            },
            {
              weekNumber: 3,
              title: "Redis Caching & Async Queues",
              description: "Implement cache-aside patterns, TTL strategies, and background job queues.",
              skills: ["Redis", "BullMQ", "Caching"],
              resources: [
                { title: "Redis University Caching", type: "Course" },
                { title: "Distributed Rate Limiting", type: "Article" },
              ],
              completed: false,
              order: 3,
            },
            {
              weekNumber: 4,
              title: "System Design Fundamentals",
              description: "Load balancers, consistent hashing, sharding, and designing scalable web apps.",
              skills: ["System Design", "Architecture"],
              resources: [
                { title: "System Design Primer", type: "GitHub" },
                { title: "Designing Data-Intensive Apps Ch.1-3", type: "Book" },
              ],
              completed: false,
              order: 4,
            },
            {
              weekNumber: 5,
              title: "Docker, CI/CD & Cloud Deployment",
              description: "Multi-stage Docker builds, GitHub Actions pipelines, and production observability.",
              skills: ["Docker", "GitHub Actions", "CI/CD"],
              resources: [
                { title: "Docker Multi-Stage Builds", type: "Docs" },
              ],
              completed: false,
              order: 5,
            },
            {
              weekNumber: 6,
              title: "Mock Interviews & DSA Sprint",
              description: "Timed LeetCode medium/hard patterns + behavioral STAR story refinement.",
              skills: ["Data Structures", "Algorithms", "Behavioral"],
              resources: [
                { title: "NeetCode 150", type: "Practice" },
              ],
              completed: false,
              order: 6,
            },
          ],
        },
      },
    });
  }

  const existingInterview = await prisma.interviewSession.count({ where: { userId: studentUser.id } });
  if (existingInterview === 0) {
    await prisma.interviewSession.create({
      data: {
        userId: studentUser.id,
        roleTitle: "Full Stack SDE-1",
        difficulty: "Medium",
        mode: InterviewMode.TECHNICAL,
        overallScore: 84,
        status: "COMPLETED",
        isDemoMode: true,
        completedAt: new Date(),
        questions: [
          {
            id: "q1",
            question: "How would you design rate limiting for a public REST API in a distributed Node.js backend?",
            topic: "System Design",
          },
          {
            id: "q2",
            question: "Explain how PostgreSQL handles concurrent transactions and when you would use row-level locking.",
            topic: "Databases",
          },
          {
            id: "q3",
            question: "In Next.js App Router, when should you choose Server Actions vs Route Handlers?",
            topic: "Frontend Architecture",
          },
        ],
        answers: [
          "Use Redis with a sliding window or token bucket algorithm keyed by user ID or IP, returning 429 with Retry-After headers.",
          "PostgreSQL uses MVCC so readers don't block writers; FOR UPDATE row locks help prevent race conditions during balance updates.",
          "Server Actions are great for form mutations tied to UI components, while Route Handlers suit webhooks, external REST consumers, and file uploads.",
        ],
        feedback: {
          summary: "Strong architectural clarity and practical production instincts.",
          strengths: ["Clear explanation of MVCC and Redis token bucket", "Good distinction between Server Actions and Route Handlers"],
          improvements: ["Mention atomic Lua scripts in Redis to avoid race conditions", "Discuss isolation levels like Serializable vs Read Committed"],
          perQuestion: [
            { score: 85, comment: "Solid Redis approach; mention Lua atomicity for bonus points." },
            { score: 86, comment: "Accurate MVCC + FOR UPDATE explanation." },
            { score: 81, comment: "Good practical framing; also note HTTP caching and streaming use cases." },
          ],
        },
      },
    });
  }

  const existingNotifs = await prisma.notification.count({ where: { userId: studentUser.id } });
  if (existingNotifs === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: studentUser.id,
          title: "Shortlisted at Razorpay!",
          message: "Your application for Software Development Engineer - 1 has been shortlisted for Round 1.",
          type: "SUCCESS",
          link: "/dashboard/applications",
        },
        {
          userId: studentUser.id,
          title: "Application Deadline Approaching",
          message: "Atlassian Backend Engineering Intern closes in 8 days. Review your skill match before applying.",
          type: "WARNING",
          link: "/dashboard/opportunities",
        },
        {
          userId: studentUser.id,
          title: "Resume Analysis Complete",
          message: "Your latest resume scored 84/100 on ATS compatibility. View 3 recommended improvements.",
          type: "INFO",
          link: "/dashboard/resume",
        },
      ],
    });
  }

  const existingLogs = await prisma.activityLog.count({ where: { userId: studentUser.id } });
  if (existingLogs === 0) {
    await prisma.activityLog.createMany({
      data: [
        { userId: studentUser.id, action: "Completed AI Mock Interview", details: "Full Stack SDE-1 (Score: 84%)" },
        { userId: studentUser.id, action: "Analyzed Resume PDF", details: "Aarav_Sharma_Resume_2026.pdf (ATS: 84)" },
        { userId: studentUser.id, action: "Completed Roadmap Milestone", details: "Week 2: PostgreSQL Indexing & Query Optimization" },
        { userId: studentUser.id, action: "Applied to Razorpay", details: "Software Development Engineer - 1" },
      ],
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
