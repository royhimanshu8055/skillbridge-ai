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

const FALLBACK_EXTERNAL_JOBS = [
  {
    id: "ext-demo-1",
    title: "Full Stack Developer (React & Node.js)",
    companyName: "Zerodha Tech (Demo Feed)",
    location: "Bengaluru, India",
    salary: "₹14 - 20 LPA",
    url: "https://www.naukri.com/full-stack-developer-jobs",
    source: "Demo Feed",
    description: "TypeScript, React, Next.js, Node.js, PostgreSQL, Redis, Docker, REST APIs",
  },
  {
    id: "ext-demo-2",
    title: "SDE-1 Full Stack Engineer",
    companyName: "Postman (Demo Feed)",
    location: "Remote / Bengaluru, India",
    salary: "₹18 - 25 LPA",
    url: "https://www.naukri.com/sde-1-jobs",
    source: "Demo Feed",
    description: "JavaScript, TypeScript, React, Node.js, MySQL, AWS, Microservices, Git",
  },
  {
    id: "ext-demo-3",
    title: "Junior Backend & Cloud Engineer",
    companyName: "Freshworks (Demo Feed)",
    location: "Chennai, India",
    salary: "₹10 - 15 LPA",
    url: "https://www.naukri.com/backend-developer-jobs",
    source: "Demo Feed",
    description: "Python, Node.js, PostgreSQL, Docker, Kubernetes, CI/CD, Linux",
  },
];

function matchesCountryFilter(location: string, country: string): boolean {
  if (!country || country === "all") return true;
  const loc = location.toLowerCase();
  switch (country) {
    case "india":
      return /\bindia\b|bengaluru|bangalore|hyderabad|pune|mumbai|chennai|delhi|noida|gurgaon|worldwide|anywhere/.test(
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
    const country = (searchParams.get("country") || "all").toLowerCase();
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

    if (combined.length > 0) {
      const filtered = combined
        .filter((x) => (terms.length > 0 ? x.relevance > 0 : true))
        .filter((x) => x.item.matchScore >= minMatch)
        .filter((x) => matchesCountryFilter(x.item.location, country))
        .sort((a, b) => b.relevance - a.relevance || b.item.matchScore - a.item.matchScore)
        .slice(0, 16)
        .map((x) => x.item);

      return NextResponse.json({
        jobs: filtered,
        live: true,
        provider: "Remotive + Arbeitnow",
      });
    }

    const demoJobs: ExternalJobItem[] = FALLBACK_EXTERNAL_JOBS.map((j) => {
      const skills = extractSkillsFromText(`${j.title} ${j.description}`);
      const match = calculateSkillMatch(studentSkills, skills);
      return {
        id: j.id,
        title: j.title,
        companyName: j.companyName,
        location: j.location,
        salary: j.salary,
        url: j.url,
        source: j.source,
        skills,
        matchScore: match.score,
        missingSkills: match.missing,
      };
    }).filter((j) => j.matchScore >= minMatch && matchesCountryFilter(j.location, country));

    return NextResponse.json({ jobs: demoJobs, live: false, provider: "Demo Feed" });
  } catch (err) {
    console.error("External jobs API error:", err);
    return NextResponse.json({ jobs: [], live: false, provider: "Fallback" });
  }
}
