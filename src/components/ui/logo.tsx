import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 font-semibold tracking-tight">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
        <Sparkles className="h-4 w-4" />
      </span>
      <span className="text-base font-semibold">
        SkillBridge <span className="text-primary">AI</span>
      </span>
    </Link>
  );
}
