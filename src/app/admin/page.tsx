import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AdminDashboardPage() {
  let colleges = [
    { id: "1", name: "National Institute of Technology, Bengaluru", code: "NITB", location: "Bengaluru, India" },
    { id: "2", name: "Indian Institute of Information Technology, Pune", code: "IIITP", location: "Pune, India" },
  ];
  let totalUsers = 7;
  let totalResumes = 1;
  let totalInterviews = 1;
  let isDemo = false;

  try {
    const [c, u, r, i] = await Promise.all([
      prisma.college.findMany(),
      prisma.user.count(),
      prisma.resumeAnalysis.count(),
      prisma.interviewSession.count(),
    ]);
    if (c.length > 0) colleges = c;
    totalUsers = u;
    totalResumes = r;
    totalInterviews = i;
  } catch {
    isDemo = true;
  }

  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY?.trim());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Super Admin Control Plane</h1>
          <p className="text-sm text-muted-foreground">
            Multi-college tenant overview, AI service telemetry, and platform governance.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isDemo && <Badge variant="warning">DB Offline Fallback</Badge>}
          <Badge variant={hasOpenAI ? "success" : "secondary"}>
            {hasOpenAI ? "Live OpenAI API" : "AI Demo Mode"}
          </Badge>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Onboarded Colleges</CardDescription>
            <CardTitle className="text-2xl">{colleges.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">Active campus tenants</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Platform Users</CardDescription>
            <CardTitle className="text-2xl">{totalUsers}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">Students, Officers & Admins</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Resumes Analyzed</CardDescription>
            <CardTitle className="text-2xl">{totalResumes}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">PDF extractions processed</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Mock Interviews</CardDescription>
            <CardTitle className="text-2xl">{totalInterviews}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">AI-evaluated sessions</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Partner Institutions</CardTitle>
          <CardDescription>Colleges configured in SkillBridge AI</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {colleges.map((c) => (
            <div key={c.id} className="flex items-center justify-between rounded-lg border border-border p-3.5 text-sm">
              <div>
                <p className="font-medium">{c.name}</p>
                <p className="text-xs text-muted-foreground">{c.location}</p>
              </div>
              <Badge variant="outline">{c.code}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
