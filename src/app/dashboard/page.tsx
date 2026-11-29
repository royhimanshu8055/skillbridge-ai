import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowUpRight,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Compass,
  FileSearch,
  MessageSquareCode,
  Sparkles,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { getStudentDashboardData } from "@/lib/demo-data";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import { calculateSkillMatch, daysUntil, formatDate } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export default async function StudentDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  let effectiveUserId = session.user.id;
  if (await isDatabaseAvailable()) {
    try {
      const dbUser =
        (await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true } })) ??
        (await prisma.user.findUnique({
          where: { email: session.user.email.toLowerCase() },
          select: { id: true },
        }));
      if (dbUser) effectiveUserId = dbUser.id;
    } catch {
      // Fallback to session id
    }
  }

  const data = await getStudentDashboardData(effectiveUserId);
  const profile = data.profile;
  const studentSkills = profile?.skills ?? [];

  const matchedOpps = data.opportunities.map((opp) => ({
    ...opp,
    match: calculateSkillMatch(studentSkills, opp.requiredSkills),
  }));

  const recommendedJobs = matchedOpps.filter((o) => o.type === "FULL_TIME").slice(0, 3);
  const recommendedInternships = matchedOpps.filter((o) => o.type === "INTERNSHIP").slice(0, 3);

  const activeRoadmap = data.roadmaps[0];
  const completedMilestones = activeRoadmap?.milestones.filter((m) => m.completed).length ?? 0;
  const totalMilestones = activeRoadmap?.milestones.length ?? 0;
  const roadmapProgress =
    totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  const completedInterviews = data.interviews.filter((i) => i.status === "COMPLETED");
  const avgInterviewScore = completedInterviews.length
    ? Math.round(
        completedInterviews.reduce((acc, i) => acc + (i.overallScore ?? 0), 0) /
          completedInterviews.length
      )
    : 0;

  const skillGaps = (data.latestResume?.skillGaps as { skill: string; priority: string; reason: string }[] | null) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome back, {session.user.name.split(" ")[0]}
          </h1>
          <p className="text-sm text-muted-foreground">
            Track your placement readiness, resume score, skill gaps, and upcoming campus drives.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {data.isDbOffline && (
            <Badge variant="warning">Demo Mode (Offline DB Fallback)</Badge>
          )}
          <Link href={`/u/${effectiveUserId}`} target="_blank">
            <Button variant="outline" size="sm">
              <ArrowUpRight className="h-4 w-4" />
              View Public Profile
            </Button>
          </Link>
          <Link href="/dashboard/resume">
            <Button size="sm">
              <FileSearch className="h-4 w-4" />
              Analyze Resume
            </Button>
          </Link>
        </div>
      </div>

      {/* Top KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Profile Completion</CardDescription>
            <CardTitle className="text-2xl">{profile?.profileCompletion ?? 40}%</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={profile?.profileCompletion ?? 40} />
            <p className="text-xs text-muted-foreground">
              {profile?.branch ?? "CSE"} • CGPA {profile?.cgpa ?? "—"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Resume Analysis Score</CardDescription>
            <CardTitle className="text-2xl">{data.latestResume?.atsScore ?? 0}/100</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={data.latestResume?.atsScore ?? 0} />
            <p className="text-xs text-muted-foreground truncate">
              {data.latestResume?.fileName ?? "No resume uploaded yet"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Career Readiness Score</CardDescription>
            <CardTitle className="text-2xl">{profile?.careerReadinessScore ?? 55}%</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={profile?.careerReadinessScore ?? 55} />
            <p className="text-xs text-muted-foreground">
              Based on skills, ATS & mock interviews
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Interview Prep Progress</CardDescription>
            <CardTitle className="text-2xl">
              {completedInterviews.length} {completedInterviews.length === 1 ? "session" : "sessions"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={avgInterviewScore} />
            <p className="text-xs text-muted-foreground">
              Avg score: {avgInterviewScore ? `${avgInterviewScore}/100` : "Not started"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Middle Row: Recommended Jobs & Internships + Skill Gap Summary */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Recommended Jobs & Internships</CardTitle>
              <CardDescription>Ranked by your verified skill overlap</CardDescription>
            </div>
            <Link href="/dashboard/opportunities">
              <Button variant="ghost" size="sm">
                View all <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2.5">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Full-Time Roles
              </p>
              {recommendedJobs.map((job) => (
                <div
                  key={job.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3.5"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">{job.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {job.company.name} • {job.stipendOrSalary} • {job.location}
                    </p>
                  </div>
                  <Badge variant={job.match.score >= 70 ? "success" : "secondary"}>
                    {job.match.score}% Match
                  </Badge>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Internships
              </p>
              {recommendedInternships.map((intern) => (
                <div
                  key={intern.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3.5"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">{intern.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {intern.company.name} • {intern.stipendOrSalary} • {intern.workMode}
                    </p>
                  </div>
                  <Badge variant={intern.match.score >= 70 ? "success" : "secondary"}>
                    {intern.match.score}% Match
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Skill Gap Summary + Roadmap Progress */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                Skill Gap Summary
              </CardTitle>
              <CardDescription>Top gaps detected from your resume & target roles</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {skillGaps.length > 0 ? (
                skillGaps.map((gap) => (
                  <div key={gap.skill} className="rounded-lg border border-border p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{gap.skill}</span>
                      <Badge variant={gap.priority === "High" ? "danger" : "warning"}>
                        {gap.priority}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{gap.reason}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  Upload your resume to detect personalized skill gaps.
                </p>
              )}
              <Link href="/dashboard/roadmap" className="block pt-1">
                <Button variant="outline" size="sm" className="w-full">
                  <Compass className="h-4 w-4" />
                  Open Learning Roadmap
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Learning Roadmap</CardTitle>
              <CardDescription>{activeRoadmap?.targetRole ?? "Create a roadmap"}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span>
                  {completedMilestones} of {totalMilestones} milestones completed
                </span>
                <span className="font-medium">{roadmapProgress}%</span>
              </div>
              <Progress value={roadmapProgress} />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Row: Deadlines + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-amber-500" />
              Upcoming Application Deadlines
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.opportunities.slice(0, 4).map((opp) => (
              <div key={opp.id} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium truncate">{opp.title}</p>
                  <p className="text-xs text-muted-foreground">{opp.company.name}</p>
                </div>
                <div className="text-right shrink-0">
                  <Badge variant={daysUntil(opp.deadline) <= 10 ? "warning" : "secondary"}>
                    {daysUntil(opp.deadline)}d left
                  </Badge>
                  <p className="mt-1 text-[11px] text-muted-foreground">{formatDate(opp.deadline)}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.activities.map((act) => (
              <div key={act.id} className="flex items-start justify-between gap-3 rounded-lg border border-border p-3 text-sm">
                <div>
                  <p className="font-medium">{act.action}</p>
                  {act.details && <p className="text-xs text-muted-foreground">{act.details}</p>}
                </div>
                <span className="text-xs text-muted-foreground shrink-0">
                  {formatDate(act.createdAt)}
                </span>
              </div>
            ))}
            <div className="pt-1 flex gap-2">
              <Link href="/dashboard/interview" className="flex-1">
                <Button variant="outline" size="sm" className="w-full">
                  <MessageSquareCode className="h-4 w-4" />
                  Practice Interview
                </Button>
              </Link>
              <Link href="/dashboard/match" className="flex-1">
                <Button variant="outline" size="sm" className="w-full">
                  <Briefcase className="h-4 w-4" />
                  Check Job Match
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
