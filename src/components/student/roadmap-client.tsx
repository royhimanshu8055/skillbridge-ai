"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Circle, Compass, Loader2, Plus } from "lucide-react";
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

export function RoadmapClient({ initialRoadmaps }: { initialRoadmaps: RoadmapItem[] }) {
  const [roadmaps, setRoadmaps] = useState<RoadmapItem[]>(initialRoadmaps);
  const [targetRole, setTargetRole] = useState("Backend Engineer");
  const [generating, setGenerating] = useState(false);

  const active = roadmaps[0];

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!targetRole.trim()) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetRole: targetRole.trim(), currentLevel: "Intermediate" }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to generate roadmap");
        return;
      }
      setRoadmaps((prev) => [data.roadmap, ...prev]);
      toast.success(`Generated ${targetRole} roadmap`);
    } finally {
      setGenerating(false);
    }
  }

  async function toggleMilestone(milestoneId: string, nextCompleted: boolean) {
    setRoadmaps((prev) =>
      prev.map((rm, idx) => {
        if (idx !== 0) return rm;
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Skill Learning Roadmap</h1>
          <p className="text-sm text-muted-foreground">
            Generate AI-tailored weekly milestones to close skill gaps before placement drives.
          </p>
        </div>
        {active?.isDemoMode && <Badge variant="warning">Demo Mode</Badge>}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Generate New Roadmap</CardTitle>
          <CardDescription>Specify your target role to build a 6-week plan.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="flex flex-wrap gap-3">
            <Input
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g., Full Stack SDE-1, Cloud Engineer, ML Engineer"
              className="max-w-sm"
            />
            <Button type="submit" disabled={generating}>
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Generate Roadmap
            </Button>
          </form>
        </CardContent>
      </Card>

      {active && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Compass className="h-4 w-4 text-primary" />
                  {active.targetRole}
                </CardTitle>
                <CardDescription>
                  {active.estimatedWeeks}-week plan • {active.currentLevel} level
                </CardDescription>
              </div>
              <Badge>{active.progress}% Complete</Badge>
            </div>
            <Progress value={active.progress} className="mt-3" />
          </CardHeader>
          <CardContent className="space-y-3">
            {active.milestones.map((m) => (
              <div
                key={m.id}
                onClick={() => toggleMilestone(m.id, !m.completed)}
                className="flex items-start gap-3 rounded-lg border border-border p-4 hover:bg-muted/40 transition-colors cursor-pointer"
              >
                {m.completed ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                )}
                <div className="flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium">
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
                  <p className="text-xs text-muted-foreground">{m.description}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
