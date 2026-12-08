"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Briefcase, Check, ExternalLink, Globe, Loader2, MapPin, Plus, Search } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { calculateSkillMatch } from "@/lib/utils";

const COMPANY_CAREERS_MAP: Record<string, string> = {
  atlassian: "https://www.atlassian.com/company/careers/all-jobs?location=India",
  swiggy: "https://careers.swiggy.com/",
  razorpay: "https://razorpay.com/jobs/",
  cred: "https://careers.cred.club/",
  "zoho corp": "https://www.zoho.com/careers/",
  zoho: "https://www.zoho.com/careers/",
  google: "https://www.google.com/about/careers/applications/jobs/results/?location=India",
  tcs: "https://www.tcs.com/careers",
  airtel: "https://www.airtel.in/careers/",
  infosys: "https://www.infosys.com/careers/",
  flipkart: "https://www.flipkartcareers.com/",
  zerodha: "https://zerodha.com/careers/",
  freshworks: "https://www.freshworks.com/company/careers/",
};

function getCompanyCareersUrl(companyName: string, title: string): string {
  const key = companyName.toLowerCase().trim();
  for (const [k, url] of Object.entries(COMPANY_CAREERS_MAP)) {
    if (key.includes(k)) return url;
  }
  return `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(`${companyName} ${title}`)}&location=India`;
}

export interface OpportunityItem {
  id: string;
  title: string;
  companyName: string;
  type: "INTERNSHIP" | "FULL_TIME";
  workMode: "REMOTE" | "HYBRID" | "ONSITE";
  location: string;
  stipendOrSalary: string;
  minCgpa: number;
  requiredSkills: string[];
  description: string;
  daysLeft: number;
  matchScore: number;
  alreadyApplied: boolean;
}

interface ExternalJob {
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

const KNOWN_TECH = [
  "TypeScript", "JavaScript", "Python", "Java", "C++", "React", "Next.js",
  "Node.js", "Express.js", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Docker",
  "Kubernetes", "AWS", "Tailwind CSS", "GraphQL", "REST APIs", "System Design", "Git",
];

export function OpportunitiesClient({
  opportunities,
  studentSkills,
}: {
  opportunities: OpportunityItem[];
  studentSkills: string[];
}) {
  const [tab, setTab] = useState<"CAMPUS" | "EXTERNAL" | "IMPORT">("CAMPUS");
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "INTERNSHIP" | "FULL_TIME">("ALL");
  const [appliedSet, setAppliedSet] = useState<Set<string>>(
    () => new Set(opportunities.filter((o) => o.alreadyApplied).map((o) => o.id))
  );
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  // External live job search state
  const [extQuery, setExtQuery] = useState("Full Stack");
  const [extCountry, setExtCountry] = useState("india");
  const [extMinMatch, setExtMinMatch] = useState("0");
  const [extLoading, setExtLoading] = useState(false);
  const [extJobs, setExtJobs] = useState<ExternalJob[]>([]);
  const [extProvider, setExtProvider] = useState<string | null>(null);

  // Import external job state (e.g. from Naukri / LinkedIn)
  const [impTitle, setImpTitle] = useState("");
  const [impCompany, setImpCompany] = useState("");
  const [impUrl, setImpUrl] = useState("");
  const [impDesc, setImpDesc] = useState("");
  const [importedJobs, setImportedJobs] = useState<ExternalJob[]>([]);

  const filtered = opportunities.filter((o) => {
    const matchesQuery =
      o.title.toLowerCase().includes(query.toLowerCase()) ||
      o.companyName.toLowerCase().includes(query.toLowerCase()) ||
      o.requiredSkills.some((s) => s.toLowerCase().includes(query.toLowerCase()));
    const matchesType = typeFilter === "ALL" || o.type === typeFilter;
    return matchesQuery && matchesType;
  });

  async function handleApply(oppId: string, title: string) {
    setSubmittingId(oppId);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunityId: oppId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not apply");
        return;
      }
      setAppliedSet((prev) => new Set(prev).add(oppId));
      toast.success(`Applied to ${title}`);
    } finally {
      setSubmittingId(null);
    }
  }

  async function searchExternalJobs(
    e?: React.FormEvent,
    overrideCountry?: string,
    overrideMinMatch?: string
  ) {
    e?.preventDefault();
    setExtLoading(true);
    try {
      const countryParam = overrideCountry ?? extCountry;
      const matchParam = overrideMinMatch ?? extMinMatch;
      const res = await fetch(
        `/api/jobs/external?q=${encodeURIComponent(extQuery)}&country=${encodeURIComponent(countryParam)}&minMatch=${encodeURIComponent(matchParam)}`
      );
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (!res.ok) {
        toast.error(data.error || "Failed to fetch external jobs");
        return;
      }
      setExtJobs(data.jobs || []);
      setExtProvider(data.provider || "Live");
    } finally {
      setExtLoading(false);
    }
  }

  function handleImportJob(e: React.FormEvent) {
    e.preventDefault();
    if (!impTitle.trim() || !impCompany.trim() || !impDesc.trim()) {
      toast.error("Enter job title, company, and description.");
      return;
    }
    const lower = `${impTitle} ${impDesc}`.toLowerCase();
    const detected = KNOWN_TECH.filter((sk) => lower.includes(sk.toLowerCase()));
    const match = calculateSkillMatch(studentSkills, detected);

    const newJob: ExternalJob = {
      id: `imp-${Date.now()}`,
      title: impTitle.trim(),
      companyName: impCompany.trim(),
      location: "External (Imported)",
      salary: "From external listing",
      url: impUrl.trim() || "https://www.naukri.com",
      source: "Imported from Naukri / External",
      skills: detected,
      matchScore: match.score,
      missingSkills: match.missing,
    };
    setImportedJobs((prev) => [newJob, ...prev]);
    setImpTitle("");
    setImpCompany("");
    setImpUrl("");
    setImpDesc("");
    toast.success(`Imported & matched (${match.score}% match)`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Opportunities</h1>
          <p className="text-sm text-muted-foreground">
            Browse campus drives, search live external tech jobs, or import a listing from Naukri / LinkedIn.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={tab === "CAMPUS" ? "default" : "outline"}
            onClick={() => setTab("CAMPUS")}
          >
            <Briefcase className="h-3.5 w-3.5" /> Campus Drives
          </Button>
          <Button
            size="sm"
            variant={tab === "EXTERNAL" ? "default" : "outline"}
            onClick={() => {
              setTab("EXTERNAL");
              if (extJobs.length === 0) searchExternalJobs();
            }}
          >
            <Globe className="h-3.5 w-3.5" /> Live External Jobs
          </Button>
          <Button
            size="sm"
            variant={tab === "IMPORT" ? "default" : "outline"}
            onClick={() => setTab("IMPORT")}
          >
            <Plus className="h-3.5 w-3.5" /> Import from Naukri / URL
          </Button>
        </div>
      </div>

      {tab === "CAMPUS" && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by role, company, or skill..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              {(["ALL", "INTERNSHIP", "FULL_TIME"] as const).map((t) => (
                <Button
                  key={t}
                  size="sm"
                  variant={typeFilter === t ? "default" : "outline"}
                  onClick={() => setTypeFilter(t)}
                >
                  {t === "ALL" ? "All" : t === "INTERNSHIP" ? "Internships" : "Full-Time"}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((opp) => {
              const isApplied = appliedSet.has(opp.id);
              return (
                <Card key={opp.id} className="flex flex-col justify-between">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <CardTitle className="text-base">{opp.title}</CardTitle>
                        <CardDescription className="mt-1 flex items-center gap-2">
                          <span className="font-medium text-foreground">{opp.companyName}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {opp.location}
                          </span>
                        </CardDescription>
                      </div>
                      <Badge variant={opp.matchScore >= 75 ? "success" : "secondary"}>
                        {opp.matchScore}% Match
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-xs text-muted-foreground leading-relaxed">{opp.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {opp.requiredSkills.map((skill) => (
                        <Badge key={skill} variant="outline" className="text-[11px]">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
                      <div className="space-y-0.5">
                        <p className="font-medium">{opp.stipendOrSalary}</p>
                        <p className="text-muted-foreground">
                          Min CGPA {opp.minCgpa} • {opp.daysLeft}d left
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={getCompanyCareersUrl(opp.companyName, opp.title)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Button size="sm" variant="outline">
                            Company Site <ExternalLink className="h-3.5 w-3.5" />
                          </Button>
                        </a>
                        <Button
                          size="sm"
                          variant={isApplied ? "secondary" : "default"}
                          disabled={isApplied || submittingId === opp.id}
                          onClick={() => handleApply(opp.id, opp.title)}
                        >
                          {isApplied ? (
                            <>
                              <Check className="h-3.5 w-3.5" /> Applied
                            </>
                          ) : (
                            <>
                              <Briefcase className="h-3.5 w-3.5" /> Apply Now
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {tab === "EXTERNAL" && (
        <div className="space-y-4">
          <form onSubmit={(e) => searchExternalJobs(e)} className="flex flex-wrap gap-3 items-center">
            <Input
              value={extQuery}
              onChange={(e) => setExtQuery(e.target.value)}
              placeholder="Search any company or role (e.g. Google, TCS, Airtel, React)..."
              className="max-w-xs"
            />
            <select
              value={extCountry}
              onChange={(e) => {
                setExtCountry(e.target.value);
                searchExternalJobs(undefined, e.target.value, extMinMatch);
              }}
              className="h-9 rounded-lg border border-border bg-background px-3 text-sm"
            >
              <option value="india">India</option>
              <option value="all">All Countries</option>
              <option value="usa">USA / Americas</option>
              <option value="europe">Europe / EMEA</option>
              <option value="remote">Remote / Worldwide</option>
            </select>
            <select
              value={extMinMatch}
              onChange={(e) => {
                setExtMinMatch(e.target.value);
                searchExternalJobs(undefined, extCountry, e.target.value);
              }}
              className="h-9 rounded-lg border border-border bg-background px-3 text-sm"
            >
              <option value="0">Any Match %</option>
              <option value="50">50%+ Match</option>
              <option value="75">75%+ Match</option>
            </select>
            <Button type="submit" disabled={extLoading}>
              {extLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              Search Live Jobs
            </Button>
            {extProvider && <Badge variant="secondary">Source: {extProvider}</Badge>}
          </form>

          {!extLoading && extJobs.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                No external jobs matched your current search and filters. Try broadening the keyword, country, or match threshold.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {extJobs.map((job) => (
                <Card key={job.id} className="flex flex-col justify-between">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <CardTitle className="text-base">{job.title}</CardTitle>
                        <CardDescription>
                          {job.companyName} • {job.location} • {job.source}
                        </CardDescription>
                      </div>
                      <Badge variant={job.matchScore >= 70 ? "success" : "secondary"}>
                        {job.matchScore}% Match
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {job.skills.map((s) => (
                        <Badge key={s} variant="outline" className="text-[11px]">
                          {s}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
                      <span className="font-medium">{job.salary}</span>
                      <a href={job.url} target="_blank" rel="noreferrer">
                        <Button size="sm" variant="outline">
                          Apply on Site <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      </a>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "IMPORT" && (
        <div className="space-y-6">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle className="text-base">Import Job from Naukri / LinkedIn / Indeed</CardTitle>
              <CardDescription>
                Paste a job listing you found externally to compute your SkillBridge Match % and missing skills.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleImportJob} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    placeholder="Job Title (e.g. Full Stack Developer)"
                    value={impTitle}
                    onChange={(e) => setImpTitle(e.target.value)}
                  />
                  <Input
                    placeholder="Company Name"
                    value={impCompany}
                    onChange={(e) => setImpCompany(e.target.value)}
                  />
                </div>
                <Input
                  placeholder="Job URL (e.g. https://www.naukri.com/...)"
                  value={impUrl}
                  onChange={(e) => setImpUrl(e.target.value)}
                />
                <Textarea
                  rows={4}
                  placeholder="Paste the job description / required skills here..."
                  value={impDesc}
                  onChange={(e) => setImpDesc(e.target.value)}
                />
                <Button type="submit">
                  <Plus className="h-4 w-4" /> Import & Calculate Match
                </Button>
              </form>
            </CardContent>
          </Card>

          {importedJobs.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2">
              {importedJobs.map((job) => (
                <Card key={job.id}>
                  <CardHeader className="flex-row items-start justify-between">
                    <div>
                      <CardTitle className="text-base">{job.title}</CardTitle>
                      <CardDescription>{job.companyName}</CardDescription>
                    </div>
                    <Badge variant={job.matchScore >= 70 ? "success" : "warning"}>
                      {job.matchScore}% Match
                    </Badge>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    <div className="flex flex-wrap gap-1.5">
                      {job.skills.map((s) => (
                        <Badge key={s} variant="secondary">
                          {s}
                        </Badge>
                      ))}
                    </div>
                    {job.missingSkills.length > 0 && (
                      <p className="text-muted-foreground">
                        Missing skills: {job.missingSkills.join(", ")}
                      </p>
                    )}
                    <a href={job.url} target="_blank" rel="noreferrer" className="inline-block">
                      <Button size="sm" variant="outline">
                        Open Original Listing <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    </a>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
