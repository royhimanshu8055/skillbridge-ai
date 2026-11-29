"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Loader2, MailCheck } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const signupSchema = z.object({
  name: z.string().min(2, "Full name is required"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["STUDENT", "OFFICER"]),
});

type SignupValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"FORM" | "OTP">("FORM");
  const [otp, setOtp] = useState("");
  const [pendingValues, setPendingValues] = useState<SignupValues | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      role: "STUDENT",
    },
  });

  async function requestOtp(values: SignupValues) {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          password: values.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not send verification OTP");
        return;
      }
      setPendingValues(values);
      setStep("OTP");
      toast.success(`Verification OTP sent to ${values.email}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyAndSignup(e: React.FormEvent) {
    e.preventDefault();
    if (!pendingValues) return;
    if (!/^\d{6}$/.test(otp.trim())) {
      toast.error("Please enter the 6-digit OTP sent to your email.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...pendingValues,
          otp: otp.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Verification failed");
        return;
      }

      await signIn("credentials", {
        email: pendingValues.email,
        password: pendingValues.password,
        redirect: false,
      });

      toast.success("Email verified & account created!");
      router.push(pendingValues.role === "OFFICER" ? "/officer" : "/dashboard");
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
          <Link href="/login">
            <Button variant="outline" size="sm">
              Sign in
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-6">
          <Card>
            <CardHeader className="space-y-1">
              <CardTitle className="text-xl">
                {step === "FORM" ? "Create your account" : "Verify your email"}
              </CardTitle>
              <CardDescription>
                {step === "FORM"
                  ? "Join SkillBridge AI to discover opportunities and build career readiness"
                  : `Enter the 6-digit verification code sent to ${pendingValues?.email}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {step === "FORM" ? (
                <form onSubmit={handleSubmit(requestOtp)} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">I am a</label>
                    <select
                      {...register("role")}
                      className="flex h-9 w-full rounded-lg border border-border bg-background px-3 text-sm"
                    >
                      <option value="STUDENT">Looking for Job &amp; Opportunities</option>
                      <option value="OFFICER">Recruiter</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="name">
                      Full Name
                    </label>
                    <Input id="name" placeholder="Your full name" {...register("name")} />
                    {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="email">
                      Email
                    </label>
                    <Input id="email" type="email" placeholder="you@example.com" {...register("email")} />
                    {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="password">
                      Password
                    </label>
                    <Input id="password" type="password" placeholder="Min. 8 characters" {...register("password")} />
                    {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
                  </div>

                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Verification OTP"}
                    {!loading && <ArrowRight className="h-4 w-4" />}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyAndSignup} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="otp">
                      6-Digit Verification Code
                    </label>
                    <Input
                      id="otp"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="123456"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      className="text-center text-lg tracking-[0.4em] font-mono"
                    />
                  </div>

                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MailCheck className="h-4 w-4" />}
                    Verify &amp; Create Account
                  </Button>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setStep("FORM");
                        setOtp("");
                      }}
                      className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Change email
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => pendingValues && requestOtp(pendingValues)}
                      className="text-primary font-medium hover:underline cursor-pointer"
                    >
                      Resend OTP
                    </button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
