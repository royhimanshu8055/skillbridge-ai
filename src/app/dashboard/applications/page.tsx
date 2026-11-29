import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getStudentDashboardData } from "@/lib/demo-data";
import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const STATUS_BADGE: Record<string, "secondary" | "default" | "warning" | "success" | "danger"> = {
  APPLIED: "secondary",
  SHORTLISTED: "default",
  INTERVIEWING: "warning",
  OFFERED: "success",
  REJECTED: "danger",
};

export default async function ApplicationsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const data = await getStudentDashboardData(session.user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My Applications</h1>
        <p className="text-sm text-muted-foreground">
          Track the status of your internship and full-time placement applications.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Submitted Applications ({data.applications.length})</CardTitle>
          <CardDescription>Updated in real time by your college placement cell.</CardDescription>
        </CardHeader>
        <CardContent>
          {data.applications.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              You haven&apos;t applied to any opportunities yet. Visit Opportunities to get started.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="pb-3 font-medium">Role</th>
                    <th className="pb-3 font-medium">Company</th>
                    <th className="pb-3 font-medium">Match</th>
                    <th className="pb-3 font-medium">Applied</th>
                    <th className="pb-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.applications.map((app) => (
                    <tr key={app.id}>
                      <td className="py-3 font-medium">{app.opportunity.title}</td>
                      <td className="py-3 text-muted-foreground">{app.opportunity.company.name}</td>
                      <td className="py-3">{app.matchScore}%</td>
                      <td className="py-3 text-muted-foreground">{formatDate(app.appliedAt)}</td>
                      <td className="py-3">
                        <Badge variant={STATUS_BADGE[app.status] || "secondary"}>{app.status}</Badge>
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
