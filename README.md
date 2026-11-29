# SkillBridge AI

**Tagline:** Discover Opportunities. Build Skills. Get Career Ready.

SkillBridge AI is a full-stack, AI-powered campus opportunity and skill development platform built with Next.js App Router, TypeScript, Tailwind CSS, Prisma ORM, PostgreSQL, Auth.js, Recharts, and an OpenAI-compatible AI service with automatic deterministic Demo Mode fallback.

## Features

- **Public Landing Page**: Product overview, capabilities, workflow steps, dashboard previews, demo testimonials, FAQ, and dark/light mode.
- **Role-Based Portals (RBAC)**:
  - **Student (`/dashboard`)**: Readiness metrics, PDF Resume Analyzer (`pdf-parse`), Job Match scoring, AI Skill Roadmap, AI Mock Interview Practice, Opportunities, Applications, Notifications, Settings.
  - **Placement Officer (`/officer`)**: Placement readiness Recharts analytics, campus drive publishing, and student cohort directory.
  - **Super Admin (`/admin`)**: Multi-college tenant overview, platform telemetry, and AI service mode status.
- **Resilient Demo Mode**: Works seamlessly without paid OpenAI keys (and gracefully falls back if PostgreSQL is offline during local UI exploration).

## Quick Start

1. Copy `.env.example` to `.env` and set `DATABASE_URL` and `AUTH_SECRET` (optional: `OPENAI_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`).
2. Start PostgreSQL (or run `docker compose up -d postgres`).
3. Push schema & seed demo data:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```

## Demo Accounts

- **Student**: `aarav.sharma@nitb.edu.in` / `Password@123`
- **Placement Officer**: `officer@nitb.edu.in` / `Password@123`
- **Super Admin**: `admin@skillbridge.ai` / `Password@123`
