import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { extractSkillsFromText } from "@/lib/ai";
import { calculateSkillMatch } from "@/lib/utils";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";

export interface ExternalJobItem {
  id: string;
  title: string;
  companyName: string;
  location: string;
  salary: string;
  url: string;
  source: string;
  skills: string[];
  matchScore: number;
  missingSkills: string[];
}

const INDIAN_TECH_JOBS = [
  {
    id: "in-tcs-1",
    title: "Full Stack Developer (React & Node.js)",
    companyName: "TCS (Tata Consultancy Services)",
    location: "Bengaluru / Pune, India",
    salary: "₹7 - 12 LPA",
    url: "https://www.tcs.com/careers",
    source: "TCS Careers",
    description: "TypeScript, React, JavaScript, Node.js, PostgreSQL, MySQL, REST APIs, Git",
  },
  {
    id: "in-airtel-1",
    title: "Software Engineer — Full Stack",
    companyName: "Airtel Digital",
    location: "Gurugram, India",
    salary: "₹14 - 22 LPA",
    url: "https://www.airtel.in/careers/",
    source: "Airtel Careers",
    description: "React, Next.js, TypeScript, Node.js, Java, PostgreSQL, Redis, Docker, Kubernetes",
  },
  {
    id: "in-google-1",
    title: "Software Engineer — Web & Cloud",
    companyName: "Google India",
    location: "Hyderabad / Bengaluru, India",
    salary: "₹28 - 45 LPA",
    url: "https://www.google.com/about/careers/applications/jobs/results/?location=India",
    source: "Google Careers",
    description: "TypeScript, React, Python, Go, SQL, Data Structures, Algorithms, System Design, GCP",
  },
  {
    id: "in-zerodha-1",
    title: "Full Stack Product Engineer",
    companyName: "Zerodha",
    location: "Bengaluru, India",
    salary: "₹16 - 24 LPA",
    url: "https://zerodha.com/careers/",
    source: "Zerodha Careers",
    description: "JavaScript, TypeScript, Vue.js, React, Python, Go, PostgreSQL, Redis, Linux",
  },
  {
    id: "in-razorpay-1",
    title: "SDE-1 Full Stack Engineer",
    companyName: "Razorpay",
    location: "Bengaluru, India",
    salary: "₹18 - 26 LPA",
    url: "https://razorpay.com/jobs/",
    source: "Razorpay Careers",
    description: "React, TypeScript, Node.js, Go, MySQL, PostgreSQL, Redis, Microservices, System Design",
  },
  {
    id: "in-flipkart-1",
    title: "Software Development Engineer (Frontend & API)",
    companyName: "Flipkart",
    location: "Bengaluru, India",
    salary: "₹20 - 30 LPA",
    url: "https://www.flipkartcareers.com/",
    source: "Flipkart Careers",
    description: "React, Next.js, JavaScript, TypeScript, HTML, CSS, Java, Node.js, Data Structures",
  },
  {
    id: "in-infosys-1",
    title: "Specialist Programmer — Full Stack / Cloud",
    companyName: "Infosys",
    location: "Hyderabad / Bengaluru / Pune, India",
    salary: "₹9 - 14 LPA",
    url: "https://www.infosys.com/careers/",
    source: "Infosys Careers",
    description: "Java, Python, React, Angular, Node.js, SQL, Docker, AWS, CI/CD",
  },
  {
    id: "in-zoho-1",
    title: "Software Developer (Web & Backend)",
    companyName: "Zoho Corporation",
    location: "Chennai, India",
    salary: "₹8 - 14 LPA",
    url: "https://www.zoho.com/careers/",
    source: "Zoho Careers",
    description: "Java, JavaScript, HTML, CSS, React, MySQL, PostgreSQL, REST APIs, Data Structures",
  },
  {
    id: "in-freshworks-1",
    title: "Backend & Cloud Software Engineer",
    companyName: "Freshworks",
    location: "Chennai / Bengaluru, India",
    salary: "₹14 - 20 LPA",
    url: "https://www.freshworks.com/company/careers/",
    source: "Freshworks Careers",
    description: "Python, Node.js, Ruby, PostgreSQL, Docker, Kubernetes, AWS, CI/CD",
  },
  {
    id: "in-swiggy-1",
    title: "AI / Data & Backend Engineer",
    companyName: "Swiggy",
    location: "Bengaluru, India",
    salary: "₹18 - 28 LPA",
    url: "https://careers.swiggy.com/",
    source: "Swiggy Careers",
    description: "Python, Machine Learning, SQL, PostgreSQL, FastAPI, Docker, Generative AI / LLMs",
  },
  {
    id: "in-microsoft-1",
    title: "Software Engineer — Full Stack & Cloud",
    companyName: "Microsoft India",
    location: "Hyderabad / Bengaluru / Noida, India",
    salary: "₹26 - 42 LPA",
    url: "https://jobs.careers.microsoft.com/global/en/search?lc=India",
    source: "Microsoft Careers",
    description: "TypeScript, React, C#, Java, Python, Azure, System Design, Data Structures, Algorithms",
  },
  {
    id: "in-amazon-1",
    title: "Software Development Engineer (SDE-1)",
    companyName: "Amazon India",
    location: "Bengaluru / Hyderabad / Chennai, India",
    salary: "₹24 - 38 LPA",
    url: "https://www.amazon.jobs/en/locations/india",
    source: "Amazon Jobs",
    description: "Java, Python, TypeScript, React, AWS, Distributed Systems, Data Structures, Algorithms",
  },
  {
    id: "in-wipro-1",
    title: "Project Engineer — Full Stack Web",
    companyName: "Wipro",
    location: "Bengaluru / Pune / Hyderabad, India",
    salary: "₹6.5 - 11 LPA",
    url: "https://careers.wipro.com/",
    source: "Wipro Careers",
    description: "Java, JavaScript, React, Node.js, SQL, HTML, CSS, Git, REST APIs",
  },
  {
    id: "in-zomato-1",
    title: "Software Development Engineer (Backend / Full Stack)",
    companyName: "Zomato",
    location: "Gurugram, India",
    salary: "₹18 - 28 LPA",
    url: "https://www.zomato.com/careers",
    source: "Zomato Careers",
    description: "Go, Python, Node.js, React, PostgreSQL, Redis, Kafka, Microservices",
  },
  {
    id: "in-phonepe-1",
    title: "Software Engineer — Payments & Frontend",
    companyName: "PhonePe",
    location: "Bengaluru / Pune, India",
    salary: "₹20 - 32 LPA",
    url: "https://www.phonepe.com/careers/",
    source: "PhonePe Careers",
    description: "Java, React, TypeScript, Next.js, Node.js, PostgreSQL, Redis, System Design",
  },
  {
    id: "in-paytm-1",
    title: "Software Engineer — Web & API",
    companyName: "Paytm",
    location: "Noida / Bengaluru, India",
    salary: "₹12 - 20 LPA",
    url: "https://paytm.com/careers/",
    source: "Paytm Careers",
    description: "JavaScript, TypeScript, React, Node.js, Java, MySQL, Redis, REST APIs",
  },
];

function matchesCountryFilter(location: string, country: string): boolean {
  if (!country || country === "all") return true;
  const loc = location.toLowerCase();
  switch (country) {
    case "india":
      return /\bindia\b|bengaluru|bangalore|hyderabad|pune|mumbai|chennai|delhi|noida|gurgaon|gurugram/.test(
        loc
      );
    case "usa":
      return /\busa\b|united states|\bus\b|americas|new york|san francisco|worldwide|anywhere/.test(loc);
    case "europe":
      return /europe|emea|germany|berlin|uk|london|france|netherlands|worldwide|anywhere/.test(loc);
    case "remote":
      return /remote|worldwide|anywhere/.test(loc);
    default:
      return true;
  }
}

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const query = (searchParams.get("q") || "Full Stack").trim();
    const country = (searchParams.get("country") || "india").toLowerCase();
    const minMatch = Number(searchParams.get("minMatch") || "0");

    let studentSkills = ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Python"];
    if (await isDatabaseAvailable()) {
      try {
        const profile = await prisma.studentProfile.findUnique({
          where: { userId: session.user.id },
          select: { skills: true },
        });
        if (profile?.skills.length) studentSkills = profile.skills;
      } catch {
        // Use default skills
      }
    }

    const jsearchKey = process.env.JSEARCH_API_KEY?.trim();
    if (jsearchKey) {
      try {
        const countryLabel = country === "india" ? " in India" : country === "usa" ? " in USA" : "";
        const res = await fetch(
          `https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(query + countryLabel)}&num_pages=1`,
          {
            headers: {
              "X-RapidAPI-Key": jsearchKey,
              "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
            },
            signal: AbortSignal.timeout(6000),
          }
        );
        if (res.ok) {
          const json = (await res.json()) as {
            data?: {
              job_id: string;
              job_title: string;
              employer_name: string;
              job_city?: string;
              job_country?: string;
              job_apply_link: string;
              job_publisher?: string;
              job_description?: string;
            }[];
          };
          const jobs: ExternalJobItem[] = (json.data || [])
            .map((j) => {
              const skills = extractSkillsFromText(`${j.job_title} ${j.job_description || ""}`);
              const match = calculateSkillMatch(studentSkills, skills);
              return {
                id: j.job_id,
                title: j.job_title,
                companyName: j.employer_name,
                location: [j.job_city, j.job_country].filter(Boolean).join(", ") || "India / Remote",
                salary: "See listing",
                url: j.job_apply_link,
                source: j.job_publisher || "JSearch",
                skills: skills.slice(0, 8),
                matchScore: match.score,
                missingSkills: match.missing.slice(0, 5),
              };
            })
            .filter((j) => j.matchScore >= minMatch && matchesCountryFilter(j.location, country))
            .slice(0, 15);
          return NextResponse.json({ jobs, live: true, provider: "JSearch" });
        }
      } catch {
        // Fall through to free APIs
      }
    }

    const terms = query
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 1 && t !== "development" && t !== "developer" && t !== "engineer");

    const [remotiveRes, arbeitnowRes] = await Promise.allSettled([
      fetch(`https://remotive.com/api/remote-jobs?category=software-dev&limit=60`, {
        signal: AbortSignal.timeout(6000),
      }),
      fetch(`https://www.arbeitnow.com/api/job-board-api`, {
        signal: AbortSignal.timeout(6000),
      }),
    ]);

    const combined: { relevance: number; item: ExternalJobItem }[] = [];

    if (remotiveRes.status === "fulfilled" && remotiveRes.value.ok) {
      const json = (await remotiveRes.value.json()) as {
        jobs?: {
          id: number;
          title: string;
          company_name: string;
          candidate_required_location: string;
          salary: string;
          url: string;
          tags?: string[];
          description?: string;
        }[];
      };
      for (const j of json.jobs || []) {
        const rawText = `${j.title} ${(j.tags || []).join(" ")} ${j.description || ""}`;
        const skills = extractSkillsFromText(rawText);
        const match = calculateSkillMatch(studentSkills, skills);
        const titleLower = j.title.toLowerCase();
        const textLower = rawText.toLowerCase();
        const relevance = terms.reduce(
          (acc, term) => acc + (titleLower.includes(term) ? 3 : textLower.includes(term) ? 1 : 0),
          0
        );
        combined.push({
          relevance,
          item: {
            id: `rem-${j.id}`,
            title: j.title,
            companyName: j.company_name,
            location: j.candidate_required_location || "Remote",
            salary: j.salary || "Competitive",
            url: j.url,
            source: "Remotive",
            skills: skills.slice(0, 8),
            matchScore: match.score,
            missingSkills: match.missing.slice(0, 5),
          },
        });
      }
    }

    if (arbeitnowRes.status === "fulfilled" && arbeitnowRes.value.ok) {
      const json = (await arbeitnowRes.value.json()) as {
        data?: {
          slug: string;
          title: string;
          company_name: string;
          location: string;
          remote: boolean;
          url: string;
          tags?: string[];
          description?: string;
        }[];
      };
      for (const j of (json.data || []).slice(0, 60)) {
        const rawText = `${j.title} ${(j.tags || []).join(" ")} ${j.description || ""}`;
        const skills = extractSkillsFromText(rawText);
        const match = calculateSkillMatch(studentSkills, skills);
        const titleLower = j.title.toLowerCase();
        const textLower = rawText.toLowerCase();
        const relevance = terms.reduce(
          (acc, term) => acc + (titleLower.includes(term) ? 3 : textLower.includes(term) ? 1 : 0),
          0
        );
        combined.push({
          relevance,
          item: {
            id: `arb-${j.slug}`,
            title: j.title,
            companyName: j.company_name,
            location: j.remote ? `${j.location || "Europe"} (Remote)` : j.location || "Europe",
            salary: "See listing",
            url: j.url,
            source: "Arbeitnow",
            skills: skills.slice(0, 8),
            matchScore: match.score,
            missingSkills: match.missing.slice(0, 5),
          },
        });
      }
    }

    const indianJobs: { relevance: number; item: ExternalJobItem }[] = INDIAN_TECH_JOBS.map((j) => {
      const skills = extractSkillsFromText(`${j.title} ${j.description}`);
      const match = calculateSkillMatch(studentSkills, skills);
      const titleLower = j.title.toLowerCase();
      const textLower = `${j.title} ${j.companyName} ${j.description}`.toLowerCase();
      const relevance = terms.reduce(
        (acc, term) => acc + (titleLower.includes(term) ? 3 : textLower.includes(term) ? 1 : 0),
        0
      );
      return {
        relevance,
        item: {
          id: j.id,
          title: j.title,
          companyName: j.companyName,
          location: j.location,
          salary: j.salary,
          url: j.url,
          source: j.source,
          skills: skills.slice(0, 8),
          matchScore: match.score,
          missingSkills: match.missing.slice(0, 5),
        },
      };
    });

    if (country === "india") {
      combined.unshift(...indianJobs);
    }

    if (combined.length > 0) {
      const filtered = combined
        .filter((x) => (terms.length > 0 ? x.relevance > 0 : true))
        .filter((x) => x.item.matchScore >= minMatch)
        .filter((x) => matchesCountryFilter(x.item.location, country))
        .sort((a, b) => b.relevance - a.relevance || b.item.matchScore - a.item.matchScore)
        .slice(0, 16)
        .map((x) => x.item);

      // If user searched for a specific company or role with few matches, add direct Naukri/LinkedIn apply cards
      if (query && filtered.length < 4 && minMatch === 0) {
        const qSlug = query.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const locParam = country === "india" ? "India" : "";
        filtered.push(
          {
            id: `direct-naukri-${qSlug}`,
            title: `${query} — Live Openings`,
            companyName: `Naukri.com (${query})`,
            location: "India",
            salary: "See listing",
            url: `https://www.naukri.com/${qSlug}-jobs`,
            source: "Naukri",
            skills: studentSkills.slice(0, 5),
            matchScore: 80,
            missingSkills: [],
          },
          {
            id: `direct-linkedin-${qSlug}`,
            title: `${query} — Apply on LinkedIn`,
            companyName: `LinkedIn Jobs (${query})`,
            location: locParam || "Global / Remote",
            salary: "See listing",
            url: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(query)}${locParam ? `&location=${encodeURIComponent(locParam)}` : ""}`,
            source: "LinkedIn",
            skills: studentSkills.slice(0, 5),
            matchScore: 80,
            missingSkills: [],
          }
        );
      }

      return NextResponse.json({
        jobs: filtered,
        live: true,
        provider: country === "india" ? "Indian Tech Careers + Live Feed" : "Remotive + Arbeitnow",
      });
    }

    const fallbackJobs = indianJobs
      .filter((x) => (terms.length > 0 ? x.relevance > 0 : true))
      .map((x) => x.item)
      .filter((j) => j.matchScore >= minMatch && matchesCountryFilter(j.location, country));

    return NextResponse.json({ jobs: fallbackJobs, live: false, provider: "Indian Tech Careers" });
  } catch (err) {
    console.error("External jobs API error:", err);
    return NextResponse.json({ jobs: [], live: false, provider: "Fallback" });
  }
}
