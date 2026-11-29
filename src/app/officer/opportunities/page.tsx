"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Plus } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

interface CreatedDrive {
  id: string;
  title: string;
  companyName: string;
  type: string;
  stipendOrSalary: string;
  minCgpa: number;
}

export default function OfficerOpportunitiesPage() {
  const [title, setTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [type, setType] = useState<"FULL_TIME" | "INTERNSHIP">("FULL_TIME");
  const [workMode, setWorkMode] = useState<"HYBRID" | "REMOTE" | "ONSITE">("HYBRID");
  const [location, setLocation] = useState("Bengaluru, India");
  const [stipendOrSalary, setStipendOrSalary] = useState("₹16 LPA");
  const [minCgpa, setMinCgpa] = useState("7.0");
  const [skillsText, setSkillsText] = useState("TypeScript, React, Node.js, PostgreSQL");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState<CreatedDrive[]>([]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/officer/opportunities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          companyName,
          type,
          workMode,
          location,
          stipendOrSalary,
          minCgpa: Number(minCgpa),
          requiredSkills: skillsText.split(",").map((s) => s.trim()).filter(Boolean),
          description,
          deadlineDays: 14,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to publish drive");
        return;
      }
      setCreated((prev) => [
        {
          id: data.opportunity.id,
          title,
          companyName,
          type,
          stipendOrSalary,
          minCgpa: Number(minCgpa),
        },
        ...prev,
      ]);
      setTitle("");
      setCompanyName("");
      setDescription("");
      toast.success("Campus drive published");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Drives & Opportunities</h1>
        <p className="text-sm text-muted-foreground">
          Publish verified campus job & internship drives with automated eligibility rules.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Publish New Campus Drive</CardTitle>
          <CardDescription>Students matching CGPA and branch criteria will see this immediately.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Role Title</label>
                <Input required placeholder="Software Engineer - 1" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Company Name</label>
                <Input required placeholder="Razorpay" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as typeof type)}
                  className="flex h-9 w-full rounded-lg border border-border bg-background px-3 text-sm"
                >
                  <option value="FULL_TIME">Full-Time</option>
                  <option value="INTERNSHIP">Internship</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Work Mode</label>
                <select
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value as typeof workMode)}
                  className="flex h-9 w-full rounded-lg border border-border bg-background px-3 text-sm"
                >
                  <option value="HYBRID">Hybrid</option>
                  <option value="REMOTE">Remote</option>
                  <option value="ONSITE">Onsite</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Compensation</label>
                <Input required value={stipendOrSalary} onChange={(e) => setStipendOrSalary(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Min CGPA</label>
                <Input required type="number" step="0.1" value={minCgpa} onChange={(e) => setMinCgpa(e.target.value)} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Location</label>
                <Input required value={location} onChange={(e) => setLocation(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Required Skills (comma-separated)</label>
                <Input required value={skillsText} onChange={(e) => setSkillsText(e.target.value)} />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Role Description</label>
              <Textarea required rows={3} placeholder="Describe responsibilities and hiring rounds..." value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>

            <Button type="submit" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Publish Drive
            </Button>
          </form>
        </CardContent>
      </Card>

      {created.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recently Published</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {created.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                <div>
                  <p className="font-medium">{c.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {c.companyName} • {c.stipendOrSalary} • Min CGPA {c.minCgpa}
                  </p>
                </div>
                <Badge variant="success">OPEN</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
