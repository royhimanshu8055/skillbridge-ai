"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  FileText,
  Layers,
  Loader2,
  Mic,
  Plus,
  Sparkles,
  Target,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export interface MilestoneItem {
  id: string;
  weekNumber: number;
  title: string;
  description: string;
  skills: string[];
  resources?: { title: string; type: string }[] | unknown;
  completed: boolean;
}

export interface RoadmapItem {
  id: string;
  targetRole: string;
  currentLevel: string;
  estimatedWeeks: number;
  progress: number;
  isDemoMode: boolean;
  milestones: MilestoneItem[];
}

const POPULAR_ROLES = [
  "Full Stack Engineer",
  "Backend Engineer",
  "Frontend Engineer",
  "AI / ML Engineer",
  "Data Engineer",
  "DevOps / Cloud Engineer",
];

const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;

const PREVIEW_PILLARS = [
  {
    icon: Target,
    title: "Weekly Milestones",
    desc: "Structured week-by-week plan with interactive progress tracking.",
  },
  {
    icon: BookOpen,
    title: "Curated Resources",
    desc: "Focused guides, documentation, and practice topics per week.",
  },
  {
    icon: Layers,
    title: "Hands-On Projects",
    desc: "Practical build tasks designed to strengthen your portfolio and CV.",
  },
  {
    icon: Mic,
    title: "Interview Checkpoints",
    desc: "Prep milestones aligned to what technical recruiters actually test.",
  },
];

export function RoadmapClient({
  initialRoadmaps,
  profileSkills = [],
  cvFileName = null,
}: {
  initialRoadmaps: RoadmapItem[];
  profileSkills?: string[];
  cvFileName?: string | null;
}) {
  const [roadmaps, setRoadmaps] = useState<RoadmapItem[]>(initialRoadmaps);
  const [activeIndex, setActiveIndex] = useState(0);
  const [targetRole, setTargetRole] = useState("Backend Engineer");
  const [currentLevel, setCurrentLevel] = useState<(typeof LEVELS)[number]>("Intermediate");
  const [generating, setGenerating] = useState(false);

  const active = roadmaps[activeIndex] ?? roadmaps[0];

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!targetRole.trim()) {
      toast.error("Enter or select a target role");
      return;
    }
    setGenerating(true);
    try {
      const res = await fetch("/api/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetRole: targetRole.trim(), currentLevel }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to generate roadmap");
        return;
      }
      setRoadmaps((prev) => [data.roadmap, ...prev]);
      setActiveIndex(0);
      toast.success(`Generated ${targetRole.trim()} roadmap`);
    } finally {
      setGenerating(false);
    }
  }

  async function toggleMilestone(milestoneId: string, nextCompleted: boolean) {
    const currentRoadmapId = active?.id;
    setRoadmaps((prev) =>
      prev.map((rm) => {
        if (rm.id !== currentRoadmapId) return rm;
        const milestones = rm.milestones.map((m) =>
          m.id === milestoneId ? { ...m, completed: nextCompleted } : m
        );
        const progress = Math.round(
          (milestones.filter((m) => m.completed).length / Math.max(1, milestones.length)) * 100
        );
        return { ...rm, milestones, progress };
      })
    );

    await fetch("/api/roadmap", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ milestoneId, completed: nextCompleted }),
    });
    toast.success(nextCompleted ? "Milestone marked complete" : "Milestone reopened");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Skill Learning Roadmap</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Build a structured weekly learning plan tailored to your current skills and target role.
          </p>
        </div>
        <Link href="/dashboard/interview">
          <Button variant="outline" size="sm">
            <Mic className="h-4 w-4" />
            Practice Mock Interview
          </Button>
        </Link>
      </div>

      {/* CV / Skill Context Banner */}
      <Card className={profileSkills.length > 0 ? "border-primary/25 bg-primary/5" : "border-dashed"}>
        <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium">
              <FileText className="h-4 w-4 text-primary" />
              {cvFileName ? (
                <span>
                  Tailoring roadmaps using your CV (<span className="text-primary">{cvFileName}</span>) &amp;{" "}
                  {profileSkills.length} skills
                </span>
              ) : profileSkills.length > 0 ? (
                <span>Tailoring roadmaps using your {profileSkills.length} profile skills</span>
              ) : (
                <span>Upload your CV in Profile for a more personalized roadmap</span>
              )}
            </div>
            {profileSkills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {profileSkills.slice(0, 10).map((s) => (
                  <Badge key={s} variant="secondary" className="text-[11px]">
                    {s}
                  </Badge>
                ))}
                {profileSkills.length > 10 && (
                  <Badge variant="outline" className="text-[11px]">
                    +{profileSkills.length - 10} more
                  </Badge>
                )}
              </div>
            )}
          </div>
          <Link href="/dashboard/profile" className="shrink-0">
            <Button variant="outline" size="sm">
              {cvFileName ? "Update Profile" : "Upload CV"} <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Generator Card */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            Generate New Roadmap
          </CardTitle>
          <CardDescription>
            Pick a popular role or type your own, choose your experience level, and generate a 6-week plan.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {POPULAR_ROLES.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setTargetRole(role)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  targetRole === role
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-muted/30 text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}
              >
                {role}
              </button>
            ))}
          </div>

          <form onSubmit={handleGenerate} className="flex flex-wrap items-center gap-3">
            <Input
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g., Full Stack SDE-1, Cloud Engineer, ML Engineer"
              className="flex-1 min-w-[220px] max-w-md"
            />
            <select
              value={currentLevel}
              onChange={(e) => setCurrentLevel(e.target.value as (typeof LEVELS)[number])}
              className="flex h-9 rounded-lg border border-border bg-background px-3 text-sm"
              aria-label="Current Level"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
            <Button type="submit" disabled={generating}>
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {generating ? "Generating..." : "Generate Roadmap"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Saved Roadmaps Switcher */}
      {roadmaps.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Saved Roadmaps:</span>
          {roadmaps.map((rm, idx) => (
            <button
              key={rm.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                idx === activeIndex
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {rm.targetRole} ({rm.progress}%)
            </button>
          ))}
        </div>
      )}

      {!active ? (
        <Card className="border-dashed">
          <CardContent className="p-8 space-y-6">
            <div className="text-center space-y-2 max-w-md mx-auto">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mx-auto">
                <Compass className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-semibold">Your personalized roadmap will appear here</h2>
              <p className="text-sm text-muted-foreground">
                Select a target role above and click <span className="text-foreground font-medium">Generate Roadmap</span> to create your interactive 6-week study plan.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {PREVIEW_PILLARS.map((item) => {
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
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Compass className="h-4 w-4 text-primary" />
                  {active.targetRole}
                </CardTitle>
                <CardDescription>
                  {active.estimatedWeeks}-week plan • {active.currentLevel} level • Click any week to mark complete
                </CardDescription>
              </div>
              <Badge variant={active.progress === 100 ? "success" : "default"}>
                {active.progress}% Complete
              </Badge>
            </div>
            <Progress value={active.progress} className="mt-3" />
          </CardHeader>
          <CardContent className="space-y-3">
            {active.milestones.map((m) => {
              const resources = Array.isArray(m.resources)
                ? (m.resources as { title: string; type: string }[])
                : [];
              return (
                <div
                  key={m.id}
                  onClick={() => toggleMilestone(m.id, !m.completed)}
                  className={`flex items-start gap-3 rounded-xl border p-4 transition-colors cursor-pointer ${
                    m.completed
                      ? "border-emerald-500/30 bg-emerald-500/5"
                      : "border-border hover:bg-muted/40"
                  }`}
                >
                  {m.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className={`text-sm font-medium ${m.completed ? "line-through text-muted-foreground" : ""}`}>
                        Week {m.weekNumber}: {m.title}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {m.skills.map((s) => (
                          <Badge key={s} variant="secondary" className="text-[10px]">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{m.description}</p>
                    {resources.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {resources.map((r, i) => (
                          <Badge key={i} variant="outline" className="text-[10px] gap-1 font-normal">
                            <BookOpen className="h-2.5 w-2.5 text-primary" />
                            {r.title} ({r.type})
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
