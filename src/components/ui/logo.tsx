import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 font-semibold tracking-tight group">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm ring-1 ring-white/10 transition-transform group-hover:scale-105">
        <svg
          className="h-4.5 w-4.5"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Bridge arch connecting skills to opportunities */}
          <path
            d="M3 17.5C5.5 11.5 9.2 8.5 12 8.5C14.8 8.5 18.5 11.5 21 17.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M3 17.5H21"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />
          {/* Rising career / AI spark node */}
          <circle cx="12" cy="5.2" r="1.8" fill="currentColor" />
          <path
            d="M7.5 17.5V13.2M12 17.5V11.2M16.5 17.5V13.2"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
        </svg>
      </span>
      <span className="text-base font-semibold">
        SkillBridge <span className="text-primary">AI</span>
      </span>
    </Link>
  );
}
