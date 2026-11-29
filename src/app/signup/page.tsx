"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowRight, Loader2 } from "lucide-react";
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
  branch: z.string().optional(),
  graduationYear: z.string().optional(),
});

type SignupValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      role: "STUDENT",
      branch: "CSE",
      graduationYear: "2026",
    },
  });

  const selectedRole = watch("role");

  async function onSubmit(values: SignupValues) {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          graduationYear: values.graduationYear ? Number(values.graduationYear) : 2026,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Unable to create account");
        return;
      }

      await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      toast.success("Account created! Welcome to SkillBridge AI.");
      router.push(values.role === "OFFICER" ? "/officer" : "/dashboard");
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
              <CardTitle className="text-xl">Create your account</CardTitle>
              <CardDescription>Join your campus placement & skill intelligence hub</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">I am a</label>
                  <select
                    {...register("role")}
                    className="flex h-9 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  >
                    <option value="STUDENT">Job Seeker / Candidate</option>
                    <option value="OFFICER">Recruiter / Hiring Manager</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium" htmlFor="name">
                    Full Name
                  </label>
                  <Input id="name" placeholder="Aarav Sharma" {...register("name")} />
                  {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium" htmlFor="email">
                    College Email
                  </label>
                  <Input id="email" type="email" placeholder="aarav@college.edu.in" {...register("email")} />
                  {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
                </div>

                {selectedRole === "STUDENT" && (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium" htmlFor="branch">
                        Branch
                      </label>
                      <Input id="branch" placeholder="CSE" {...register("branch")} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium" htmlFor="gradYear">
                        Grad Year
                      </label>
                      <Input id="gradYear" type="number" placeholder="2026" {...register("graduationYear")} />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-sm font-medium" htmlFor="password">
                    Password
                  </label>
                  <Input id="password" type="password" placeholder="Min. 8 characters" {...register("password")} />
                  {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Get Started"}
                  {!loading && <ArrowRight className="h-4 w-4" />}
                </Button>
              </form>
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
