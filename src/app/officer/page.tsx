import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OfficerAnalyticsChart } from "@/components/officer/analytics-chart";
import { DEMO_OPPORTUNITIES } from "@/lib/demo-data";

export default async function OfficerDashboardPage() {
  let studentCount = 5;
  let companyCount = 5;
  let oppCount = DEMO_OPPORTUNITIES.length;
  let appCount = 2;
  let isDemo = false;

  try {
    const [s, c, o, a] = await Promise.all([
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.company.count(),
      prisma.opportunity.count({ where: { status: "OPEN" } }),
      prisma.application.count(),
    ]);
    studentCount = s;
    companyCount = c;
    oppCount = o;
    appCount = a;
  } catch {
    isDemo = true;
  }

  const branchData = [
    { branch: "CSE", readiness: 84, students: 120 },
    { branch: "IT", readiness: 79, students: 90 },
    { branch: "ECE", readiness: 72, students: 85 },
    { branch: "EEE", readiness: 68, students: 60 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Placement Cell Overview</h1>
          <p className="text-sm text-muted-foreground">
            Monitor campus drives, student career readiness, and recruiter pipelines.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isDemo && <Badge variant="warning">Demo Mode</Badge>}
          <Link href="/officer/opportunities">
            <Button size="sm">Manage Drives</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Registered Students</CardDescription>
            <CardTitle className="text-2xl">{studentCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">Active placement cohort</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Partner Companies</CardDescription>
            <CardTitle className="text-2xl">{companyCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">Verified campus recruiters</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Open Drives</CardDescription>
            <CardTitle className="text-2xl">{oppCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">Internships & full-time</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Applications</CardDescription>
            <CardTitle className="text-2xl">{appCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">Across active campus drives</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Department-Wise Placement Readiness (%)</CardTitle>
          <CardDescription>Average readiness across resume ATS, skills, and mock interviews</CardDescription>
        </CardHeader>
        <CardContent>
          <OfficerAnalyticsChart data={branchData} />
        </CardContent>
      </Card>
    </div>
  );
}
