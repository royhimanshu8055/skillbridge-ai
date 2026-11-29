import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CheckCircle2, FileText, Sparkles, Upload, XCircle } from "lucide-react";
import { auth } from "@/lib/auth";
import { getStudentDashboardData } from "@/lib/demo-data";
import { extractSkillsFromText } from "@/lib/ai";
import { calculateSkillMatch } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

async function extractSkillsFromCvData(cvData: string | null | undefined): Promise<string[]> {
  if (!cvData || !cvData.includes("base64,")) return [];
  try {
    const base64 = cvData.split("base64,")[1];
    if (!base64) return [];
    const buffer = Buffer.from(base64, "base64");
    const { PDFParse } = await import("pdf-parse");
    const parser = new PDFParse({ data: buffer });
    const textResult = await parser.getText();
    await parser.destroy();
    const rawText = textResult.text?.trim() || "";
    return rawText ? extractSkillsFromText(rawText) : [];
  } catch {
    return [];
  }
}

export default async function JobMatchPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const data = await getStudentDashboardData(session.user.id);
  const profile = data.profile as
    | (NonNullable<typeof data.profile> & { cvFileName?: string | null; cvData?: string | null })
    | null;

  const profileSkills = profile?.skills ?? [];
  const resumeAnalysisSkills =
    (data.latestResume?.parsedData as { skills?: string[] } | null)?.skills ?? [];
  const cvExtractedSkills = await extractSkillsFromCvData(profile?.cvData);

  // Merge skills from Profile, uploaded CV PDF, and latest Resume Analysis
  const skillMap = new Map<string, string>();
  for (const s of [...cvExtractedSkills, ...resumeAnalysisSkills, ...profileSkills]) {
    const clean = s.trim();
    if (clean && !skillMap.has(clean.toLowerCase())) {
      skillMap.set(clean.toLowerCase(), clean);
    }
  }
  const effectiveSkills = Array.from(skillMap.values());
  const hasCv = Boolean(profile?.cvFileName || profile?.cvData);

  const matches = data.opportunities
    .map((opp) => ({
      opp,
      match: calculateSkillMatch(effectiveSkills, opp.requiredSkills),
    }))
    .sort((a, b) => b.match.score - a.match.score);

  const recommendedCount = matches.filter((m) => m.match.score >= 70 && m.match.matched.length > 0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AI Job Match</h1>
          <p className="text-sm text-muted-foreground">
            Personalized job suggestions ranked by your uploaded CV and profile skills.
          </p>
        </div>
        <Link href="/dashboard/profile">
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4" />
            {hasCv ? "Update CV in Profile" : "Upload CV in Profile"}
          </Button>
        </Link>
      </div>

      {/* CV Source Banner */}
      <Card className={hasCv ? "border-primary/30 bg-primary/5" : "border-dashed"}>
        <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium">
              {hasCv ? (
                <>
                  <FileText className="h-4 w-4 text-primary" />
                  <span>
                    Suggestions powered by your CV:{" "}
                    <span className="text-primary">{profile?.cvFileName || "Uploaded Resume"}</span>
                  </span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span>Upload your CV in Profile for tailored AI job suggestions</span>
                </>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {effectiveSkills.length > 0
                ? `${effectiveSkills.length} skills analyzed • ${recommendedCount} strong job matches found`
                : "No skills detected yet. Upload your CV PDF in Profile to match against open roles."}
            </p>
            {effectiveSkills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {effectiveSkills.slice(0, 12).map((skill) => (
                  <Badge key={skill} variant="secondary" className="text-[11px]">
                    {skill}
                  </Badge>
                ))}
                {effectiveSkills.length > 12 && (
                  <Badge variant="outline" className="text-[11px]">
                    +{effectiveSkills.length - 12} more
                  </Badge>
                )}
              </div>
            )}
          </div>
          {!hasCv && (
            <Link href="/dashboard/profile" className="shrink-0">
              <Button size="sm">
                Upload CV <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {matches.map(({ opp, match }) => {
          const isTopMatch = match.score >= 70 && match.matched.length > 0;
          return (
            <Card key={opp.id} className={isTopMatch ? "border-emerald-500/30" : undefined}>
              <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <CardTitle>{opp.title}</CardTitle>
                    {isTopMatch && (
                      <Badge variant="success" className="gap-1 text-[11px]">
                        <Sparkles className="h-3 w-3" /> Recommended for your CV
                      </Badge>
                    )}
                  </div>
                  <CardDescription>
                    {opp.company.name} • {opp.stipendOrSalary} • Min CGPA {opp.minCgpa}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={match.score >= 75 ? "success" : match.score >= 50 ? "warning" : "danger"}>
                    {match.score}% Compatibility
                  </Badge>
                  <Link href="/dashboard/opportunities">
                    <Button variant="outline" size="sm">
                      View &amp; Apply
                    </Button>
                  </Link>
                </div>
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
          );
        })}
      </div>
    </div>
  );
}
