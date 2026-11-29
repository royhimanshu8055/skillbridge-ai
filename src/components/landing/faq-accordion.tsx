"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "Does SkillBridge AI work without a paid OpenAI API key?",
    a: "Yes. When OPENAI_API_KEY is not configured, SkillBridge AI automatically switches to a clearly labeled Demo Mode powered by deterministic parsing, skill-gap heuristics, and realistic mock data so every module remains 100% functional.",
  },
  {
    q: "How are students matched to campus jobs and internships?",
    a: "Our Job Match engine evaluates a student's verified skills, CGPA, eligible branch, and latest resume analysis against each opportunity's requirements to compute a transparent match score and highlight exact missing skills.",
  },
  {
    q: "What can Placement Officers do on the platform?",
    a: "Placement Officers can verify companies, publish campus drives with CGPA and branch eligibility rules, track student applications across stages, and monitor branch-wise placement readiness analytics.",
  },
  {
    q: "Is student data secure and role-protected?",
    a: "Yes. Authentication uses Auth.js with bcrypt password hashing, JWT sessions, and Next.js proxy middleware enforcing strict Student, Placement Officer, and Super Admin access boundaries.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-border rounded-xl border border-border bg-card">
      {FAQS.map((item, i) => {
        const open = openIndex === i;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIndex(open ? null : i)}
              className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium hover:bg-muted/40 transition-colors cursor-pointer"
            >
              <span>{item.q}</span>
              <ChevronDown
                className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")}
              />
            </button>
            {open && (
              <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
