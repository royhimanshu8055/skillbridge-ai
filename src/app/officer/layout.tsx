import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AppShell, type NavItem } from "@/components/layout/app-shell";

const OFFICER_NAV: NavItem[] = [
  { label: "Overview & Analytics", href: "/officer", iconName: "dashboard" },
  { label: "Drives & Opportunities", href: "/officer/opportunities", iconName: "opportunities" },
  { label: "Applications", href: "/officer/applications", iconName: "applications" },
  { label: "Students Directory", href: "/officer/students", iconName: "students" },
];

export default async function OfficerLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "OFFICER" && session.user.role !== "ADMIN") redirect("/dashboard");

  return (
    <AppShell
      navItems={OFFICER_NAV}
      portalTitle="Placement Officer Console"
      user={{
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
      }}
    >
      {children}
    </AppShell>
  );
}
