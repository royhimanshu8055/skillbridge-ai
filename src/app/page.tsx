import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Compass,
  FileSearch,
  GraduationCap,
  Layers,
  MessageSquareCode,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { FaqAccordion } from "@/components/landing/faq-accordion";

const FEATURES = [
  {
    icon: FileSearch,
    title: "AI Resume Analyzer",
    desc: "Upload PDFs for instant text extraction, ATS scoring, structured parsing, and actionable bullet-level improvements.",
  },
  {
    icon: Target,
    title: "Smart Job Matching",
    desc: "Transparent skill-overlap scoring, eligibility checks, and missing-skill alerts for every campus opportunity.",
  },
  {
    icon: Compass,
    title: "Personalized Skill Roadmaps",
    desc: "Week-by-week learning plans tailored to your target role, current stack, and placement timeline.",
  },
  {
    icon: MessageSquareCode,
    title: "AI Interview Practice",
    desc: "Role-specific technical, behavioral, and system design mock interviews with structured rubric feedback.",
  },
  {
    icon: BarChart3,
    title: "Placement Cell Analytics",
    desc: "Real-time visibility into student readiness, company drives, shortlists, and branch-wise placement trends.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise RBAC & Security",
    desc: "Dedicated portals for Students, Placement Officers, and Super Admins with protected server routes.",
  },
];

const STEPS = [
  { step: "01", title: "Create Your Profile", desc: "Import your academic details, skills, and target roles in under two minutes." },
  { step: "02", title: "Analyze & Benchmark", desc: "Upload your PDF resume to uncover ATS scores and high-priority skill gaps." },
  { step: "03", title: "Upskill & Practice", desc: "Follow your personalized roadmap and run AI mock interviews with instant scoring." },
  { step: "04", title: "Apply & Get Placed", desc: "Apply to high-match campus drives and track every interview stage in one place." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* 1. Navbar */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Logo />
          <nav className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">
              Features
            </a>
            <a href="#opportunities" className="hover:text-foreground transition-colors">
              Opportunities
            </a>
            <a href="#previews" className="hover:text-foreground transition-colors">
              Dashboards
            </a>
            <a href="#faq" className="hover:text-foreground transition-colors">
              FAQ
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Log in
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm">Sign up</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 2. Hero Section */}
        <section className="mx-auto max-w-6xl px-6 pt-20 pb-16 md:pt-24 md:pb-20">
          <div className="mx-auto max-w-3xl text-center space-y-6">
            <Badge variant="secondary" className="px-3 py-1 text-xs">
              <Sparkles className="mr-1.5 h-3.5 w-3.5 text-primary" />
              Discover Opportunities. Build Skills. Get Career Ready.
            </Badge>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl text-foreground">
              Your Skills. Your Opportunities. Your Future.
            </h1>
            <p className="mx-auto max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">
              An intelligent career platform that helps students discover opportunities, understand their
              skill gaps, and prepare confidently for placements.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/signup">
                <Button size="lg">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button variant="outline" size="lg">
                  Explore Features
                </Button>
              </a>
            </div>
            <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                PDF Resume Parsing
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Deterministic Demo Mode Included
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                3 Role-Based Portals
              </span>
            </div>
          </div>
        </section>

        {/* 3. Platform Overview */}
        <section id="opportunities" className="border-y border-border bg-muted/30 py-14">
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid gap-8 md:grid-cols-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-primary">Platform Overview</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                  One connected workspace for campus placements.
                </h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed md:col-span-2">
                SkillBridge AI bridges the gap between academic learning and industry hiring. Students get
                data-driven clarity on why they match (or miss) roles, a structured roadmap to close gaps,
                and mock interview feedback. Placement cells get live readiness telemetry, streamlined drive
                management, and automated eligibility filtering.
              </p>
            </div>
          </div>
        </section>

        {/* 4. Key Features */}
        <section id="features" className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-2xl space-y-2 mb-10">
            <p className="text-xs font-medium uppercase tracking-wider text-primary">Capabilities</p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              Built like a modern engineering career suite
            </h2>
            <p className="text-sm text-muted-foreground">
              Every module is backed by structured PostgreSQL models, Zod validation, and OpenAI-compatible AI pipelines.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <Card key={f.title} className="transition-colors hover:border-primary/40">
                <CardHeader>
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <f.icon className="h-4 w-4" />
                  </div>
                  <CardTitle>{f.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* 5. How It Works */}
        <section className="border-y border-border bg-muted/20 py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl space-y-2 mb-10">
              <p className="text-xs font-medium uppercase tracking-wider text-primary">Workflow</p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">How SkillBridge AI works</h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s) => (
                <div key={s.step} className="rounded-xl border border-border bg-card p-5 space-y-2">
                  <span className="font-mono text-xs font-semibold text-primary">{s.step}</span>
                  <h3 className="text-sm font-semibold">{s.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6 & 7. Student & Placement Officer Dashboard Previews */}
        <section id="previews" className="mx-auto max-w-6xl px-6 py-20 space-y-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-primary">Product Previews</p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              Tailored workspaces for students and placement officers
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Student Dashboard Preview */}
            <Card className="overflow-hidden">
              <CardHeader className="border-b border-border bg-muted/30 flex-row items-center justify-between space-y-0">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-primary" />
                  <CardTitle className="text-sm">Student Workspace Preview</CardTitle>
                </div>
                <Badge variant="success">Readiness: 81%</Badge>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-xs text-muted-foreground">Resume ATS</p>
                    <p className="mt-1 text-xl font-semibold">84/100</p>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-xs text-muted-foreground">Top Match</p>
                    <p className="mt-1 text-xl font-semibold">88%</p>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-xs text-muted-foreground">Roadmap</p>
                    <p className="mt-1 text-xl font-semibold">33%</p>
                  </div>
                </div>
                <div className="space-y-2 rounded-lg border border-border p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">Full Stack SDE-1 Roadmap</span>
                    <span className="text-muted-foreground">2 / 6 milestones</span>
                  </div>
                  <Progress value={33} />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border p-3 text-xs">
                  <div>
                    <p className="font-medium">Razorpay — SDE-1 (Full Stack)</p>
                    <p className="text-muted-foreground">Missing: Redis, System Design</p>
                  </div>
                  <Badge>84% Match</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Placement Officer Dashboard Preview */}
            <Card className="overflow-hidden">
              <CardHeader className="border-b border-border bg-muted/30 flex-row items-center justify-between space-y-0">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-emerald-600" />
                  <CardTitle className="text-sm">Placement Officer Console Preview</CardTitle>
                </div>
                <Badge variant="secondary">NIT Bengaluru</Badge>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-xs text-muted-foreground">Active Drives</p>
                    <p className="mt-1 text-xl font-semibold">14</p>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-xs text-muted-foreground">Shortlisted</p>
                    <p className="mt-1 text-xl font-semibold">128</p>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-xs text-muted-foreground">Avg Readiness</p>
                    <p className="mt-1 text-xl font-semibold">79%</p>
                  </div>
                </div>
                <div className="space-y-2 rounded-lg border border-border p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">CSE Batch Placement Readiness</span>
                    <span className="font-medium text-emerald-600">84%</span>
                  </div>
                  <Progress value={84} />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border p-3 text-xs">
                  <div>
                    <p className="font-medium">Atlassian — Backend Intern</p>
                    <p className="text-muted-foreground">42 eligible applicants • Closes in 8d</p>
                  </div>
                  <Badge variant="success">OPEN</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 8. Benefits for Students & Colleges */}
        <section className="border-y border-border bg-muted/20 py-20">
          <div className="mx-auto max-w-6xl px-6 grid gap-8 md:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-wider">
                  <GraduationCap className="h-4 w-4" /> For Students
                </div>
                <CardTitle className="text-lg">Clarity before every application</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-sm text-muted-foreground">
                <p className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> Instant ATS resume scoring & missing keyword detection</p>
                <p className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> Skill-based job matching instead of blind applying</p>
                <p className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> Weekly upskilling milestones & AI mock interviews</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2 text-emerald-600 text-xs font-semibold uppercase tracking-wider">
                  <Users className="h-4 w-4" /> For Colleges & Placement Cells
                </div>
                <CardTitle className="text-lg">Higher conversion across campus drives</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-sm text-muted-foreground">
                <p className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> Automated CGPA & branch eligibility enforcement</p>
                <p className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> Cohort-wide skill gap heatmaps before recruiter visits</p>
                <p className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> Centralized company, drive, and offer tracking</p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 9. Testimonials (Clearly Labeled Demo Content) */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-primary">Testimonials</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight">
                Trusted by students & placement teams
              </h2>
            </div>
            <Badge variant="outline">Demo Content</Badge>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                quote:
                  "The resume analyzer flagged my missing Redis and System Design keywords two weeks before Razorpay visited campus.",
                name: "Aarav Sharma",
                role: "B.Tech CSE (Demo Profile)",
              },
              {
                quote:
                  "We cut manual eligibility spreadsheet checks completely and gained real-time readiness metrics per department.",
                name: "Dr. Meera Krishnan",
                role: "Placement Officer (Demo Profile)",
              },
              {
                quote:
                  "Practicing behavioral and technical rounds with structured rubric feedback made my actual interviews feel familiar.",
                name: "Priya Nair",
                role: "Final-Year Student (Demo Profile)",
              },
            ].map((t) => (
              <Card key={t.name}>
                <CardContent className="p-5 space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                  <div>
                    <p className="text-sm font-medium">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* 10. FAQ */}
        <section id="faq" className="mx-auto max-w-3xl px-6 pb-20">
          <div className="text-center space-y-2 mb-8">
            <p className="text-xs font-medium uppercase tracking-wider text-primary">FAQ</p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">Common questions</h2>
          </div>
          <FaqAccordion />
        </section>
      </main>

      {/* 11. Footer */}
      <footer className="border-t border-border bg-muted/20 py-10">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-3">
            <Briefcase className="h-4 w-4 text-primary" />
            <span>SkillBridge AI — Campus Opportunity & Skill Intelligence Platform</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="mailto:contact@skillbridge.ai" className="hover:text-foreground transition-colors">
              contact@skillbridge.ai
            </a>
            <Link href="/login" className="hover:text-foreground transition-colors">
              Portal Login
            </Link>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-foreground transition-colors">
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
