"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  FileCheck2,
  FileSearch,
  FileText,
  Layers,
  Loader2,
  Sparkles,
  Target,
  UploadCloud,
  X,
} from "lucide-react";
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

const TARGET_ROLES = [
  "Full Stack Engineer",
  "Backend Engineer",
  "Frontend Engineer",
  "AI / ML Engineer",
  "Data Engineer",
  "DevOps / Cloud Engineer",
];

const EVALUATION_PILLARS = [
  {
    icon: Target,
    title: "ATS Compatibility",
    desc: "Scores keyword alignment and formatting against recruiter filters.",
  },
  {
    icon: Sparkles,
    title: "Skill Gap Detection",
    desc: "Identifies high-priority missing skills for your target role.",
  },
  {
    icon: Layers,
    title: "Structured Parsing",
    desc: "Extracts education, projects, experience, and technical stack.",
  },
  {
    icon: CheckCircle2,
    title: "Actionable Fixes",
    desc: "Delivers concrete bullet and impact improvements.",
  },
];

export default function ResumeAnalyzerPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [inputMode, setInputMode] = useState<"PDF" | "TEXT">("PDF");
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState("");
  const [targetRole, setTargetRole] = useState("Full Stack Engineer");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisView | null>(null);

  function handleFileSelect(selected: File | null) {
    if (!selected) return;
    if (!selected.name.toLowerCase().endsWith(".pdf") && selected.type !== "application/pdf") {
      toast.error("Please upload a valid PDF file.");
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      toast.error("PDF must be 5MB or smaller.");
      return;
    }
    setFile(selected);
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (inputMode === "PDF" && !file) {
      toast.error("Please select a PDF resume to analyze.");
      return;
    }
    if (inputMode === "TEXT" && rawText.trim().length < 30) {
      toast.error("Paste at least 30 characters of resume text.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      if (inputMode === "PDF" && file) formData.append("file", file);
      if (inputMode === "TEXT" && rawText.trim()) formData.append("rawText", rawText.trim());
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
      toast.success("Resume analysis complete");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AI Resume Analyzer</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Benchmark your resume against industry ATS standards, extract structured credentials, and uncover role-specific skill gaps.
          </p>
        </div>
        <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-xs font-medium">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          ATS &amp; AI Evaluation
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left: Upload & Configuration */}
        <Card className="lg:col-span-5">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <FileSearch className="h-4 w-4 text-primary" />
              Resume Input
            </CardTitle>
            <CardDescription>
              Choose your target role and upload a PDF (up to 5MB) or paste resume text.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAnalyze} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5" /> Target Role
                </label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  {TARGET_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              {/* Input Mode Switcher */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
                  <button
                    type="button"
                    onClick={() => setInputMode("PDF")}
                    className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      inputMode === "PDF"
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <UploadCloud className="h-3.5 w-3.5" /> Upload PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode("TEXT")}
                    className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      inputMode === "TEXT"
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5" /> Paste Text
                  </button>
                </div>

                {inputMode === "PDF" ? (
                  <div className="space-y-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/pdf,.pdf"
                      className="hidden"
                      onChange={(e) => handleFileSelect(e.target.files?.[0] ?? null)}
                    />
                    {!file ? (
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => fileInputRef.current?.click()}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragging(false);
                          handleFileSelect(e.dataTransfer.files?.[0] ?? null);
                        }}
                        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors cursor-pointer ${
                          isDragging
                            ? "border-primary bg-primary/5"
                            : "border-border/80 bg-muted/20 hover:border-primary/60 hover:bg-muted/40"
                        }`}
                      >
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary mb-3">
                          <UploadCloud className="h-5 w-5" />
                        </div>
                        <p className="text-sm font-medium text-foreground">
                          Drop your PDF resume here, or <span className="text-primary underline underline-offset-2">browse</span>
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Text-selectable PDF up to 5MB
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 px-3.5 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <FileCheck2 className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{file.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {(file.size / 1024).toFixed(0)} KB • Ready for analysis
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setFile(null);
                            if (fileInputRef.current) fileInputRef.current.value = "";
                          }}
                          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                          aria-label="Remove file"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <Textarea
                      rows={8}
                      placeholder="Paste your resume summary, skills, experience, and projects here..."
                      value={rawText}
                      onChange={(e) => setRawText(e.target.value)}
                      className="resize-none text-sm"
                    />
                    <div className="flex justify-between text-[11px] text-muted-foreground">
                      <span>Minimum 30 characters required</span>
                      <span>{rawText.trim().length} characters</span>
                    </div>
                  </div>
                )}
              </div>

              <Button type="submit" className="w-full h-10" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {loading ? "Analyzing Resume..." : "Run AI Analysis"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Right: Empty State Preview or Analysis Results */}
        <div className="lg:col-span-7 space-y-6">
          {!result ? (
            <Card className="border-dashed">
              <CardContent className="p-8 space-y-6">
                <div className="text-center space-y-2 max-w-md mx-auto">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mx-auto">
                    <FileSearch className="h-6 w-6" />
                  </div>
                  <h2 className="text-lg font-semibold">Ready to evaluate your resume</h2>
                  <p className="text-sm text-muted-foreground">
                    Upload your PDF or paste resume text on the left to generate a full recruiter-grade report for{" "}
                    <span className="text-foreground font-medium">{targetRole}</span>.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {EVALUATION_PILLARS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="rounded-xl border border-border/70 bg-muted/20 p-4 space-y-1.5"
                      >
                        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                          <Icon className="h-4 w-4 text-primary shrink-0" />
                          {item.title}
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader className="flex-row items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CardTitle className="text-lg">{result.fileName}</CardTitle>
                      <Badge variant="outline" className="text-xs">{targetRole}</Badge>
                    </div>
                    <CardDescription className="leading-relaxed">{result.summary}</CardDescription>
                  </div>
                  <div className="shrink-0 text-right">
                    <Badge variant={result.atsScore >= 75 ? "success" : "warning"} className="text-xs px-2.5 py-1">
                      ATS {result.atsScore}/100
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-border/70 bg-muted/20 p-3.5 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground font-medium">ATS Compatibility</span>
                      <span className="font-semibold text-foreground">{result.atsScore}%</span>
                    </div>
                    <Progress value={result.atsScore} />
                  </div>
                  <div className="rounded-xl border border-border/70 bg-muted/20 p-3.5 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground font-medium">Overall Quality</span>
                      <span className="font-semibold text-foreground">{result.overallScore}%</span>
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
                  <CardContent className="space-y-2.5">
                    {result.skillGaps.map((g) => (
                      <div key={g.skill} className="flex items-start justify-between gap-2 text-xs">
                        <div>
                          <p className="font-medium text-foreground">{g.skill}</p>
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
