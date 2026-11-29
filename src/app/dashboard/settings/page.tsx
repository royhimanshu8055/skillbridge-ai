import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY?.trim());

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your account preferences and workspace appearance.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account Details</CardTitle>
          <CardDescription>Authenticated session metadata</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Name</span>
            <span className="font-medium">{session.user.name}</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Email</span>
            <span className="font-medium">{session.user.email}</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Role</span>
            <Badge>{session.user.role}</Badge>
          </div>
          <div className="flex justify-between items-center pt-1">
            <span className="text-muted-foreground">AI Engine Mode</span>
            <Badge variant={hasOpenAI ? "success" : "warning"}>
              {hasOpenAI ? "Live OpenAI-Compatible API" : "Deterministic Demo Mode"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Appearance</CardTitle>
            <CardDescription>Switch between light and dark theme</CardDescription>
          </div>
          <ThemeToggle />
        </CardHeader>
      </Card>
    </div>
  );
}
