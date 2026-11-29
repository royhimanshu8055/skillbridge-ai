import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  Download,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Target,
} from "lucide-react";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export const dynamic = "force-dynamic";

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let name = "Aarav Sharma";
  let email = "aarav.sharma@nitb.edu.in";
  let image: string | null = null;
  let headline = "";
  let workStatus = "";
  let companyName = "";
  let companyRole = "";
  let experienceLevel = "";
  let noticePeriod = "";
  let location = "Bengaluru, India";
  let phone = "";
  let bio =
    "Full-stack software engineer passionate about TypeScript, Next.js, PostgreSQL, and building scalable web products.";
  let skills: string[] = ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Docker"];
  let targetRoles: string[] = ["Full Stack Engineer", "Backend Engineer"];
  let githubUrl = "";
  let linkedinUrl = "";
  let portfolioUrl = "";
  let coverImage: string | null = null;
  let cvFileName: string | null = null;
  let cvData: string | null = null;
  let readinessScore = 81;

  if (await isDatabaseAvailable()) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: { studentProfile: true },
    });

    if (!user) {
      notFound();
    }

    name = user.name;
    email = user.email;
    image = user.image;

    const p = user.studentProfile as
      | (typeof user.studentProfile & {
          headline?: string | null;
          workStatus?: string | null;
          companyName?: string | null;
          companyRole?: string | null;
          experienceLevel?: string | null;
          noticePeriod?: string | null;
          coverImage?: string | null;
          cvFileName?: string | null;
          cvData?: string | null;
        })
      | null;

    if (p) {
      headline = p.headline || "";
      workStatus = p.workStatus || "";
      companyName = p.companyName || "";
      companyRole = p.companyRole || "";
      experienceLevel = p.experienceLevel || "";
      noticePeriod = p.noticePeriod || "";
      location = p.location || "";
      phone = p.phone || "";
      bio = p.bio || "";
      skills = p.skills;
      targetRoles = p.targetRoles;
      githubUrl = p.githubUrl || "";
      linkedinUrl = p.linkedinUrl || "";
      portfolioUrl = p.portfolioUrl || "";
      coverImage = p.coverImage ?? null;
      cvFileName = p.cvFileName ?? null;
      cvData = p.cvData ?? null;
      readinessScore = p.careerReadinessScore;
    }
  } else if (id !== "demo-student-1" && !id.startsWith("demo-")) {
    notFound();
  }

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Logo />
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link href="/dashboard/profile">
              <Button variant="outline" size="sm">
                Edit My Profile
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-4xl px-6 py-8 space-y-6">
        {/* Public Hero Card */}
        <Card className="overflow-hidden">
          <div className="h-40 sm:h-48 bg-gradient-to-r from-primary/20 via-primary/10 to-emerald-500/10 border-b border-border overflow-hidden">
            {coverImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={coverImage} alt={`${name} cover`} className="h-full w-full object-cover" />
            )}
          </div>

          <CardContent className="px-6 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                <div className="h-24 w-24 -mt-12 relative z-10 rounded-full border-4 border-card bg-card overflow-hidden flex items-center justify-center shadow-sm">
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={image} alt={name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full bg-primary/15 flex items-center justify-center">
                      <span className="text-2xl font-semibold text-primary">{initials || "U"}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1 pt-2 sm:pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-semibold tracking-tight">{name}</h1>
                    {workStatus === "EXPERIENCED" ? (
                      <Badge variant="secondary">Experienced</Badge>
                    ) : (
                      <Badge variant="success" className="gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Looking for Job
                      </Badge>
                    )}
                  </div>
                  {workStatus === "EXPERIENCED" && (companyRole || companyName) ? (
                    <p className="text-sm font-medium text-muted-foreground">
                      {[companyRole, companyName ? `at ${companyName}` : ""].filter(Boolean).join(" ")}
                    </p>
                  ) : headline ? (
                    <p className="text-sm font-medium text-muted-foreground">{headline}</p>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1">
                    {experienceLevel && (
                      <span className="inline-flex items-center gap-1">
                        <Briefcase className="h-3.5 w-3.5" /> {experienceLevel}
                      </span>
                    )}
                    {noticePeriod && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> Notice: {noticePeriod}
                      </span>
                    )}
                    {location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {location}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {cvData && cvFileName && (
                  <a href={cvData} download={cvFileName}>
                    <Button size="sm">
                      <Download className="h-4 w-4" /> Download CV
                    </Button>
                  </a>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border text-xs text-muted-foreground">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" /> {email}
                </span>
                {phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5" /> {phone}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {githubUrl && (
                  <a href={githubUrl} target="_blank" rel="noreferrer">
                    <Badge variant="outline" className="gap-1.5 hover:bg-muted py-1 px-2.5">
                      <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                      </svg>
                      GitHub <ExternalLink className="h-3 w-3" />
                    </Badge>
                  </a>
                )}
                {linkedinUrl && (
                  <a href={linkedinUrl} target="_blank" rel="noreferrer">
                    <Badge variant="outline" className="gap-1.5 hover:bg-muted py-1 px-2.5">
                      <svg className="h-3.5 w-3.5 fill-[#0A66C2]" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                      LinkedIn <ExternalLink className="h-3 w-3" />
                    </Badge>
                  </a>
                )}
                {portfolioUrl && (
                  <a href={portfolioUrl} target="_blank" rel="noreferrer">
                    <Badge variant="outline" className="gap-1.5 hover:bg-muted py-1 px-2.5">
                      <Globe className="h-3.5 w-3.5" /> Portfolio
                    </Badge>
                  </a>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Professional Summary */}
        {bio && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Professional Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{bio}</p>
            </CardContent>
          </Card>
        )}

        {/* Skills & Preferred Roles */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="relative overflow-hidden">
            <CardHeader className="border-b border-border/60 pb-4 flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Code2 className="h-4 w-4" />
                </span>
                Verified Skills
              </CardTitle>
              <Badge variant="secondary">{skills.length} Skills</Badge>
            </CardHeader>
            <CardContent className="pt-5 space-y-4">
              {skills.length > 0 ? (
                (() => {
                  const categories: { label: string; dot: string; match: (s: string) => boolean }[] = [
                    {
                      label: "Frontend & UI",
                      dot: "bg-blue-500",
                      match: (s) => /^(react|next\.?js|angular|vue|html|css|tailwind|figma)/i.test(s),
                    },
                    {
                      label: "Backend & Databases",
                      dot: "bg-emerald-500",
                      match: (s) =>
                        /^(node|express|django|flask|fastapi|spring|sql|postgres|mysql|mongo|redis|prisma|firebase|supabase|graphql|rest|microservices)/i.test(
                          s
                        ),
                    },
                    {
                      label: "Languages & CS Core",
                      dot: "bg-amber-500",
                      match: (s) =>
                        /^(typescript|javascript|python|java|c\+\+|c#|c|go|rust|data structures|algorithms|oop|dbms|operating systems|computer networks|system design)/i.test(
                          s
                        ),
                    },
                    {
                      label: "Cloud, DevOps & AI",
                      dot: "bg-purple-500",
                      match: () => true,
                    },
                  ];

                  const assigned = new Set<string>();
                  const groups = categories
                    .map((cat) => {
                      const items = skills.filter((sk) => {
                        if (assigned.has(sk)) return false;
                        if (cat.match(sk)) {
                          assigned.add(sk);
                          return true;
                        }
                        return false;
                      });
                      return { ...cat, items };
                    })
                    .filter((g) => g.items.length > 0);

                  return groups.map((group) => (
                    <div key={group.label} className="space-y-2">
                      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <span className={`h-2 w-2 rounded-full ${group.dot}`} />
                        <span>{group.label}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {group.items.map((s) => (
                          <span
                            key={s}
                            className="inline-flex items-center rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  ));
                })()
              ) : (
                <p className="text-sm text-muted-foreground">No skills listed yet.</p>
              )}
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden flex flex-col justify-between">
            <CardHeader className="border-b border-border/60 pb-4 flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-500">
                  <Target className="h-4 w-4" />
                </span>
                Preferred Roles
              </CardTitle>
              <Badge variant={readinessScore >= 75 ? "success" : "secondary"} className="gap-1">
                <Sparkles className="h-3 w-3" /> Readiness {readinessScore}%
              </Badge>
            </CardHeader>
            <CardContent className="pt-5 space-y-5 flex-1 flex flex-col justify-between">
              <div className="space-y-2.5">
                {targetRoles.length > 0 ? (
                  <div className="grid gap-2">
                    {targetRoles.map((r) => (
                      <div
                        key={r}
                        className="flex items-center justify-between rounded-lg border border-primary/20 bg-primary/5 px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-2.5">
                          <Briefcase className="h-4 w-4 text-primary shrink-0" />
                          <span className="text-sm font-medium text-foreground">{r}</span>
                        </div>
                        <Badge variant="outline" className="text-[11px]">
                          Target
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Open to relevant engineering roles.</p>
                )}
              </div>

              <div className="rounded-lg border border-border bg-muted/30 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground font-medium">Career Readiness Index</span>
                  <span className="font-semibold text-foreground">{readinessScore}%</span>
                </div>
                <Progress value={readinessScore} />
                <p className="text-[11px] text-muted-foreground">
                  Calculated from verified skills, CV completeness, and role alignment.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
