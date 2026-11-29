import { redirect } from "next/navigation";
import { Bell } from "lucide-react";
import { auth } from "@/lib/auth";
import { getStudentDashboardData } from "@/lib/demo-data";
import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function NotificationsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const data = await getStudentDashboardData(session.user.id);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
        <p className="text-sm text-muted-foreground">
          Placement drive alerts, shortlist updates, and AI analysis notifications.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Bell className="h-4 w-4 text-primary" /> Recent Alerts
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.notifications.length === 0 ? (
            <p className="text-sm text-muted-foreground">You are all caught up.</p>
          ) : (
            data.notifications.map((n) => (
              <div key={n.id} className="rounded-lg border border-border p-4 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">{n.title}</p>
                  <Badge variant={n.type === "SUCCESS" ? "success" : n.type === "WARNING" ? "warning" : "secondary"}>
                    {n.type}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{n.message}</p>
                <p className="text-[11px] text-muted-foreground">{formatDate(n.createdAt)}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
