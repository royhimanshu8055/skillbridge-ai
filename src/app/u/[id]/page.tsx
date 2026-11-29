import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
                <a href={`mailto:${email}`}>
                  <Button variant="outline" size="sm">
                    <Mail className="h-4 w-4" /> Contact
                  </Button>
                </a>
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
                    <Badge variant="outline" className="gap-1 hover:bg-muted">
                      GitHub <ExternalLink className="h-3 w-3" />
                    </Badge>
                  </a>
                )}
                {linkedinUrl && (
                  <a href={linkedinUrl} target="_blank" rel="noreferrer">
                    <Badge variant="outline" className="gap-1 hover:bg-muted">
                      LinkedIn <ExternalLink className="h-3 w-3" />
                    </Badge>
                  </a>
                )}
                {portfolioUrl && (
                  <a href={portfolioUrl} target="_blank" rel="noreferrer">
                    <Badge variant="outline" className="gap-1 hover:bg-muted">
                      <Globe className="h-3 w-3" /> Portfolio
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
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Verified Skills</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {skills.length > 0 ? (
                skills.map((s) => (
                  <Badge key={s} variant="secondary">
                    {s}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No skills listed yet.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base">Preferred Roles</CardTitle>
              <Badge variant="outline">Readiness {readinessScore}%</Badge>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2 pt-3">
              {targetRoles.length > 0 ? (
                targetRoles.map((r) => (
                  <Badge key={r} variant="default">
                    {r}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Open to relevant engineering roles.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
