import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import { AppShell, type NavItem } from "@/components/layout/app-shell";

const STUDENT_NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", iconName: "dashboard" },
  { label: "My Profile", href: "/dashboard/profile", iconName: "profile" },
  { label: "Resume Analyzer", href: "/dashboard/resume", iconName: "resume" },
  { label: "Opportunities", href: "/dashboard/opportunities", iconName: "opportunities" },
  { label: "Job Match", href: "/dashboard/match", iconName: "match" },
  { label: "Skill Roadmap", href: "/dashboard/roadmap", iconName: "roadmap" },
  { label: "Interview Practice", href: "/dashboard/interview", iconName: "interview" },
  { label: "Applications", href: "/dashboard/applications", iconName: "applications" },
  { label: "Notifications", href: "/dashboard/notifications", iconName: "notifications" },
  { label: "Settings", href: "/dashboard/settings", iconName: "settings" },
];

export default async function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  let effectiveUserId = session.user.id;
  let userName = session.user.name;
  let userImage: string | null = session.user.image ?? null;

  if (await isDatabaseAvailable()) {
    try {
      const dbUser =
        (await prisma.user.findUnique({
          where: { id: session.user.id },
          select: { id: true, name: true, image: true },
        })) ??
        (await prisma.user.findUnique({
          where: { email: session.user.email.toLowerCase() },
          select: { id: true, name: true, image: true },
        }));
      if (dbUser) {
        effectiveUserId = dbUser.id;
        userName = dbUser.name;
        userImage = dbUser.image;
      }
    } catch {
      // Fallback to session
    }
  }

  const navWithPublicProfile: NavItem[] = [
    ...STUDENT_NAV.slice(0, 2),
    { label: "Public Profile", href: `/u/${effectiveUserId}`, iconName: "profile" },
    ...STUDENT_NAV.slice(2),
  ];

  return (
    <AppShell
      navItems={navWithPublicProfile}
      portalTitle="Student Career Workspace"
      user={{
        name: userName,
        email: session.user.email,
        role: session.user.role,
        image: userImage,
      }}
    >
      {children}
    </AppShell>
  );
}
