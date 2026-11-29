"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Download, Search } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface OfficerApplicationRow {
  id: string;
  studentName: string;
  studentEmail: string;
  branch: string;
  cgpa: number;
  opportunityTitle: string;
  companyName: string;
  matchScore: number;
  status: "APPLIED" | "SHORTLISTED" | "INTERVIEWING" | "OFFERED" | "REJECTED";
  appliedAt: string;
}

const STATUSES: OfficerApplicationRow["status"][] = [
  "APPLIED",
  "SHORTLISTED",
  "INTERVIEWING",
  "OFFERED",
  "REJECTED",
];

export function OfficerApplicationsClient({
  initialRows,
}: {
  initialRows: OfficerApplicationRow[];
}) {
  const [rows, setRows] = useState<OfficerApplicationRow[]>(initialRows);
  const [query, setQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = rows.filter(
    (r) =>
      r.studentName.toLowerCase().includes(query.toLowerCase()) ||
      r.studentEmail.toLowerCase().includes(query.toLowerCase()) ||
      r.opportunityTitle.toLowerCase().includes(query.toLowerCase()) ||
      r.companyName.toLowerCase().includes(query.toLowerCase())
  );

  async function handleStatusChange(
    applicationId: string,
    nextStatus: OfficerApplicationRow["status"]
  ) {
    setUpdatingId(applicationId);
    try {
      const res = await fetch("/api/officer/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId, status: nextStatus }),
      });
      if (!res.ok) {
        toast.error("Failed to update status");
        return;
      }
      setRows((prev) =>
        prev.map((r) => (r.id === applicationId ? { ...r, status: nextStatus } : r))
      );
      toast.success(`Updated status to ${nextStatus}`);
    } finally {
      setUpdatingId(null);
    }
  }

  function exportCsv() {
    const header = ["Student", "Email", "Branch", "CGPA", "Company", "Role", "Match%", "Status"];
    const lines = [
      header.join(","),
      ...filtered.map((r) =>
        [
          `"${r.studentName}"`,
          `"${r.studentEmail}"`,
          r.branch,
          r.cgpa,
          `"${r.companyName}"`,
          `"${r.opportunityTitle}"`,
          r.matchScore,
          r.status,
        ].join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "skillbridge-applications.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Student Applications</h1>
          <p className="text-sm text-muted-foreground">
            Review applicants, shortlist candidates, and export drive rosters for recruiters.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={exportCsv}>
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by student, company, or role..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Applications ({filtered.length})</CardTitle>
          <CardDescription>Changing a status notifies the student automatically.</CardDescription>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No applications found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="pb-3 font-medium">Student</th>
                    <th className="pb-3 font-medium">Branch / CGPA</th>
                    <th className="pb-3 font-medium">Opportunity</th>
                    <th className="pb-3 font-medium">Match</th>
                    <th className="pb-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((row) => (
                    <tr key={row.id}>
                      <td className="py-3">
                        <p className="font-medium">{row.studentName}</p>
                        <p className="text-xs text-muted-foreground">{row.studentEmail}</p>
                      </td>
                      <td className="py-3 text-xs">
                        {row.branch} • <span className="font-mono">{row.cgpa.toFixed(2)}</span>
                      </td>
                      <td className="py-3">
                        <p className="font-medium">{row.opportunityTitle}</p>
                        <p className="text-xs text-muted-foreground">{row.companyName}</p>
                      </td>
                      <td className="py-3">
                        <Badge variant={row.matchScore >= 75 ? "success" : "secondary"}>
                          {row.matchScore}%
                        </Badge>
                      </td>
                      <td className="py-3">
                        <select
                          value={row.status}
                          disabled={updatingId === row.id}
                          onChange={(e) =>
                            handleStatusChange(
                              row.id,
                              e.target.value as OfficerApplicationRow["status"]
                            )
                          }
                          className="h-8 rounded-md border border-border bg-background px-2 text-xs"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
