"use client";

import { useState } from "react";
import { toast } from "sonner";
import { FileSearch, Loader2, Sparkles, Upload, CheckCircle2, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";

interface AnalysisView {
  id: string;
  fileName: string;
  atsScore: number;
  overallScore: number;
  summary: string;
  isDemoMode?: boolean;
  parsedData: {
    name: string;
    education: string[];
    skills: string[];
    projects: string[];
    experience: string[];
  };
  skillGaps: { skill: string; priority: string; reason: string }[];
  strengths: string[];
  suggestions: string[];
  extractedTextPreview?: string;
}

export default function ResumeAnalyzerPage() {
  const [file, setFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState("");
  const [targetRole, setTargetRole] = useState("Full Stack Engineer");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisView | null>(null);

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (!file && rawText.trim().length < 30) {
      toast.error("Upload a PDF resume or paste at least 30 characters of resume text.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      if (file) formData.append("file", file);
      if (rawText.trim()) formData.append("rawText", rawText.trim());
      formData.append("targetRole", targetRole);

      const res = await fetch("/api/resume/analyze", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Analysis failed");
        return;
      }

      setResult({ ...data.analysis, extractedTextPreview: data.extractedTextPreview });
      toast.success(data.isDemoMode ? "Analyzed in Demo Mode" : "AI Resume Analysis complete");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AI Resume Analyzer</h1>
          <p className="text-sm text-muted-foreground">
            Upload your PDF resume (max 5MB) for instant ATS scoring, structured parsing, and skill gap detection.
          </p>
        </div>
        {result?.isDemoMode && <Badge variant="warning">Demo Mode (Deterministic Fallback)</Badge>}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-4 w-4 text-primary" />
              Upload or Paste Resume
            </CardTitle>
            <CardDescription>PDF files up to 5MB are parsed directly on the server.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAnalyze} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Target Role</label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="flex h-9 w-full rounded-lg border border-border bg-background px-3 text-sm"
                >
                  <option value="Full Stack Engineer">Full Stack Engineer</option>
                  <option value="Backend Engineer">Backend Engineer</option>
                  <option value="Frontend Engineer">Frontend Engineer</option>
                  <option value="AI / ML Engineer">AI / ML Engineer</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">PDF Resume</label>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border file:border-border file:bg-muted file:px-3 file:py-1.5 file:text-xs file:font-medium hover:file:bg-muted/80"
                />
                {file && (
                  <p className="text-xs text-muted-foreground">
                    Selected: {file.name} ({Math.round(file.size / 1024)} KB)
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">Or Paste Resume Text</label>
                <Textarea
                  rows={6}
                  placeholder="Paste your resume text here if you want to test without a PDF..."
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSearch className="h-4 w-4" />}
                {loading ? "Analyzing Resume..." : "Run AI Analysis"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-3 space-y-6">
          {!result ? (
            <Card className="h-full flex items-center justify-center min-h-[340px]">
              <CardContent className="text-center space-y-2 py-12">
                <Sparkles className="h-8 w-8 text-primary mx-auto" />
                <p className="font-medium">Ready to analyze your resume</p>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Upload a PDF or paste your resume text to inspect ATS compatibility, extracted entities, and missing skills.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader className="flex-row items-center justify-between">
                  <div>
                    <CardTitle>{result.fileName}</CardTitle>
                    <CardDescription>{result.summary}</CardDescription>
                  </div>
                  <Badge variant={result.atsScore >= 75 ? "success" : "warning"}>
                    ATS {result.atsScore}/100
                  </Badge>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span>ATS Compatibility</span>
                      <span className="font-medium">{result.atsScore}%</span>
                    </div>
                    <Progress value={result.atsScore} />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span>Overall Quality</span>
                      <span className="font-medium">{result.overallScore}%</span>
                    </div>
                    <Progress value={result.overallScore} />
                  </div>
                </CardContent>
              </Card>

              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Detected Skills</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-1.5">
                    {result.parsedData.skills.length > 0 ? (
                      result.parsedData.skills.map((s) => (
                        <Badge key={s} variant="secondary">
                          {s}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        No standard technical keywords matched in extracted text.
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Skill Gaps for {targetRole}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {result.skillGaps.map((g) => (
                      <div key={g.skill} className="flex items-start justify-between gap-2 text-xs">
                        <div>
                          <p className="font-medium">{g.skill}</p>
                          <p className="text-muted-foreground">{g.reason}</p>
                        </div>
                        <Badge variant={g.priority === "High" ? "danger" : "warning"}>{g.priority}</Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Strengths
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs text-muted-foreground">
                    {result.strengths.map((s, idx) => (
                      <p key={idx}>• {s}</p>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-1.5">
                      <AlertTriangle className="h-4 w-4 text-amber-500" /> Recommended Improvements
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs text-muted-foreground">
                    {result.suggestions.map((s, idx) => (
                      <p key={idx}>• {s}</p>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Parsed Sections (Education, Projects, Experience)</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-3 text-xs">
                  <div className="space-y-1.5">
                    <p className="font-medium text-foreground">Education</p>
                    {result.parsedData.education.length ? (
                      result.parsedData.education.map((item, i) => (
                        <p key={i} className="text-muted-foreground">• {item}</p>
                      ))
                    ) : (
                      <p className="text-muted-foreground">None detected</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <p className="font-medium text-foreground">Projects</p>
                    {result.parsedData.projects.length ? (
                      result.parsedData.projects.map((item, i) => (
                        <p key={i} className="text-muted-foreground">• {item}</p>
                      ))
                    ) : (
                      <p className="text-muted-foreground">None detected</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <p className="font-medium text-foreground">Experience</p>
                    {result.parsedData.experience.length ? (
                      result.parsedData.experience.map((item, i) => (
                        <p key={i} className="text-muted-foreground">• {item}</p>
                      ))
                    ) : (
                      <p className="text-muted-foreground">None detected</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {result.extractedTextPreview && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Extracted PDF Text Preview</CardTitle>
                    <CardDescription>Verify what text was read from your uploaded document</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <pre className="whitespace-pre-wrap rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground max-h-48 overflow-y-auto font-mono">
                      {result.extractedTextPreview}
                    </pre>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
