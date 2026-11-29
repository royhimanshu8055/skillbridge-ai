import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AppShell, type NavItem } from "@/components/layout/app-shell";

const ADMIN_NAV: NavItem[] = [
  { label: "Platform Overview", href: "/admin", iconName: "admin" },
  { label: "Officer Console", href: "/officer", iconName: "companies" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  return (
    <AppShell
      navItems={ADMIN_NAV}
      portalTitle="Super Admin Control Plane"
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
