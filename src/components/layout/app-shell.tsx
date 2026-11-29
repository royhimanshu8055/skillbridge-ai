"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Bell,
  Briefcase,
  Building2,
  ClipboardList,
  Compass,
  FileSearch,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareCode,
  Settings,
  ShieldCheck,
  Target,
  User,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export interface NavItem {
  label: string;
  href: string;
  iconName:
    | "dashboard"
    | "profile"
    | "resume"
    | "opportunities"
    | "match"
    | "roadmap"
    | "interview"
    | "applications"
    | "notifications"
    | "settings"
    | "companies"
    | "students"
    | "admin";
}

const ICONS = {
  dashboard: LayoutDashboard,
  profile: User,
  resume: FileSearch,
  opportunities: Briefcase,
  match: Target,
  roadmap: Compass,
  interview: MessageSquareCode,
  applications: ClipboardList,
  notifications: Bell,
  settings: Settings,
  companies: Building2,
  students: Users,
  admin: ShieldCheck,
};

interface AppShellProps {
  children: React.ReactNode;
  navItems: NavItem[];
  user: {
    name: string;
    email: string;
    role: string;
    image?: string | null;
  };
  portalTitle: string;
}

export function AppShell({ children, navItems, user, portalTitle }: AppShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <Logo href={navItems[0]?.href || "/"} />
        <button
          type="button"
          className="lg:hidden rounded-md p-1 hover:bg-muted"
          onClick={() => setMobileOpen(false)}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 py-3 border-b border-border">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {portalTitle}
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {navItems.map((item) => {
          const Icon = ICONS[item.iconName];
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" &&
              item.href !== "/officer" &&
              item.href !== "/admin" &&
              pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 shrink-0 rounded-full border border-border bg-primary/10 overflow-hidden flex items-center justify-center text-xs font-semibold text-primary">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.image} alt={user.name} className="h-full w-full object-cover" />
              ) : (
                user.name
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((n) => n[0]?.toUpperCase())
                  .join("")
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <Badge variant="secondary" className="shrink-0 text-[10px]">
            {user.role === "STUDENT"
              ? "JOB SEEKER"
              : user.role === "OFFICER"
                ? "RECRUITER"
                : user.role}
          </Badge>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-start"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-border bg-card">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-card border-r border-border h-full">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/80 backdrop-blur-md px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <span className="text-sm font-medium text-muted-foreground hidden sm:inline">
              {portalTitle}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
