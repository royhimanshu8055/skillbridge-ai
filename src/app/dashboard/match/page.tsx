import { redirect } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { auth } from "@/lib/auth";
import { getStudentDashboardData } from "@/lib/demo-data";
import { calculateSkillMatch } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export default async function JobMatchPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const data = await getStudentDashboardData(session.user.id);
  const skills = data.profile?.skills ?? [];

  const matches = data.opportunities
    .map((opp) => ({
      opp,
      match: calculateSkillMatch(skills, opp.requiredSkills),
    }))
    .sort((a, b) => b.match.score - a.match.score);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">AI Job Match</h1>
        <p className="text-sm text-muted-foreground">
          Detailed skill-by-skill compatibility breakdown against active campus opportunities.
        </p>
      </div>

      <div className="grid gap-4">
        {matches.map(({ opp, match }) => (
          <Card key={opp.id}>
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle>{opp.title}</CardTitle>
                <CardDescription>
                  {opp.company.name} • {opp.stipendOrSalary} • Min CGPA {opp.minCgpa}
                </CardDescription>
              </div>
              <Badge variant={match.score >= 75 ? "success" : match.score >= 50 ? "warning" : "danger"}>
                {match.score}% Compatibility
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <Progress value={match.score} />
              <div className="grid gap-4 sm:grid-cols-2 text-xs">
                <div className="space-y-2">
                  <p className="font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Matched Skills ({match.matched.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {match.matched.length ? (
                      match.matched.map((s) => (
                        <Badge key={s} variant="success">
                          {s}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-muted-foreground">None yet</span>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="font-medium text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                    <XCircle className="h-3.5 w-3.5" /> Missing Skills ({match.missing.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {match.missing.length ? (
                      match.missing.map((s) => (
                        <Badge key={s} variant="warning">
                          {s}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-muted-foreground">All required skills covered!</span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
