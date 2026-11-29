"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowRight,
  Building2,
  GraduationCap,
  KeyRound,
  Loader2,
  MailCheck,
  ShieldCheck,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [authMode, setAuthMode] = useState<"PASSWORD" | "OTP">("PASSWORD");
  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginValues) {
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (res?.error) {
        toast.error("Invalid email or password");
        return;
      }

      toast.success("Signed in successfully");
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function sendLoginCode(e: React.FormEvent) {
    e.preventDefault();
    if (!otpEmail.trim()) {
      toast.error("Enter your email address");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: otpEmail.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not send login code");
        return;
      }
      setOtpSent(true);
      toast.success(`Login code sent to ${otpEmail.trim()}`);
    } finally {
      setLoading(false);
    }
  }

  async function verifyLoginCode(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(otpCode.trim())) {
      toast.error("Enter the 6-digit code sent to your email");
      return;
    }
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email: otpEmail.trim(),
        otp: otpCode.trim(),
        redirect: false,
      });
      if (res?.error) {
        toast.error("Invalid or expired code");
        return;
      }
      toast.success("Signed in with email code");
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickAccess(email: string, destination: string) {
    setValue("email", email);
    setValue("password", "Password@123");
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email,
        password: "Password@123",
        redirect: false,
      });
      if (res?.error) {
        toast.error("Sign-in failed");
        return;
      }
      toast.success("Signed in successfully");
      router.push(destination);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="flex items-center justify-between px-6 py-4 border-b border-border">
        <Logo />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link href="/signup">
            <Button variant="outline" size="sm">
              Create account
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-6">
          <Card>
            <CardHeader className="space-y-1">
              <CardTitle className="text-xl">Welcome back</CardTitle>
              <CardDescription>Sign in to your SkillBridge AI workspace</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Auth Mode Toggle */}
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
                <button
                  type="button"
                  onClick={() => setAuthMode("PASSWORD")}
                  className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    authMode === "PASSWORD"
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <KeyRound className="h-3.5 w-3.5" /> Password
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode("OTP")}
                  className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    authMode === "OTP"
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <MailCheck className="h-3.5 w-3.5" /> Email Code
                </button>
              </div>

              {authMode === "PASSWORD" ? (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="email">
                      Email
                    </label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      {...register("email")}
                    />
                    {errors.email && (
                      <p className="text-xs text-red-500">{errors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="password">
                      Password
                    </label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      {...register("password")}
                    />
                    {errors.password && (
                      <p className="text-xs text-red-500">{errors.password.message}</p>
                    )}
                  </div>

                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign In"}
                    {!loading && <ArrowRight className="h-4 w-4" />}
                  </Button>
                </form>
              ) : !otpSent ? (
                <form onSubmit={sendLoginCode} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="otp-email">
                      Email
                    </label>
                    <Input
                      id="otp-email"
                      type="email"
                      placeholder="you@example.com"
                      value={otpEmail}
                      onChange={(e) => setOtpEmail(e.target.value)}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Mail Code"}
                    {!loading && <ArrowRight className="h-4 w-4" />}
                  </Button>
                </form>
              ) : (
                <form onSubmit={verifyLoginCode} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="otp-code">
                      6-Digit Mail Code
                    </label>
                    <Input
                      id="otp-code"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="123456"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      className="text-center text-lg tracking-[0.4em] font-mono"
                    />
                    <p className="text-xs text-muted-foreground">
                      Sent to {otpEmail}
                    </p>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MailCheck className="h-4 w-4" />}
                    Verify &amp; Sign In
                  </Button>
                  <div className="flex justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpCode("");
                      }}
                      className="text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Change email
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={sendLoginCode}
                      className="text-primary font-medium hover:underline cursor-pointer"
                    >
                      Resend code
                    </button>
                  </div>
                </form>
              )}

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">Quick Access</span>
                </div>
              </div>

              <div className="grid gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="justify-start"
                  disabled={loading}
                  onClick={() => handleQuickAccess("aarav.sharma@nitb.edu.in", "/dashboard")}
                >
                  <GraduationCap className="h-4 w-4 text-primary" />
                  <span className="flex-1 text-left">Job Seeker (Aarav Sharma)</span>
                  <span className="text-xs text-muted-foreground">Candidate</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="justify-start"
                  disabled={loading}
                  onClick={() => handleQuickAccess("officer@nitb.edu.in", "/officer")}
                >
                  <Building2 className="h-4 w-4 text-emerald-600" />
                  <span className="flex-1 text-left">Recruiter Console</span>
                  <span className="text-xs text-muted-foreground">Hiring</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="justify-start"
                  disabled={loading}
                  onClick={() => handleQuickAccess("admin@skillbridge.ai", "/admin")}
                >
                  <ShieldCheck className="h-4 w-4 text-amber-600" />
                  <span className="flex-1 text-left">Platform Admin</span>
                  <span className="text-xs text-muted-foreground">Admin</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-primary font-medium hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
