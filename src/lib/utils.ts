import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function daysUntil(date: Date | string): number {
  const diff = new Date(date).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function getRoleHomePath(role?: string | null): string {
  switch (role) {
    case "ADMIN":
      return "/admin";
    case "OFFICER":
      return "/officer";
    default:
      return "/dashboard";
  }
}

export function calculateSkillMatch(
  studentSkills: string[],
  requiredSkills: string[]
): { score: number; matched: string[]; missing: string[] } {
  if (!requiredSkills.length) {
    return { score: 0, matched: [], missing: [] };
  }
  const normalizedStudent = new Set(studentSkills.map((s) => s.trim().toLowerCase()));
  const matched: string[] = [];
  const missing: string[] = [];

  for (const req of requiredSkills) {
    const key = req.trim().toLowerCase();
    const isMatch =
      normalizedStudent.has(key) ||
      Array.from(normalizedStudent).some((s) => s.includes(key) || key.includes(s));
    if (isMatch) {
      matched.push(req);
    } else {
      missing.push(req);
    }
  }

  const score = Math.round((matched.length / requiredSkills.length) * 100);
  return { score, matched, missing };
}
