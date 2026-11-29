import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import {
  OfficerApplicationsClient,
  type OfficerApplicationRow,
} from "@/components/officer/applications-client";

const DEMO_ROWS: OfficerApplicationRow[] = [
  {
    id: "demo-app-1",
    studentName: "Aarav Sharma",
    studentEmail: "aarav.sharma@nitb.edu.in",
    branch: "CSE",
    cgpa: 8.74,
    opportunityTitle: "Software Development Engineer - 1 (Full Stack)",
    companyName: "Razorpay",
    matchScore: 84,
    status: "SHORTLISTED",
    appliedAt: new Date().toISOString(),
  },
];

export default async function OfficerApplicationsPage() {
  let rows: OfficerApplicationRow[] = DEMO_ROWS;

  if (await isDatabaseAvailable()) {
    try {
      const apps = await prisma.application.findMany({
        include: {
          user: { include: { studentProfile: true } },
          opportunity: { include: { company: true } },
        },
        orderBy: { appliedAt: "desc" },
      });
      rows = apps.map((a) => ({
        id: a.id,
        studentName: a.user.name,
        studentEmail: a.user.email,
        branch: a.user.studentProfile?.branch ?? "CSE",
        cgpa: a.user.studentProfile?.cgpa ?? 0,
        opportunityTitle: a.opportunity.title,
        companyName: a.opportunity.company.name,
        matchScore: a.matchScore,
        status: a.status,
        appliedAt: a.appliedAt.toISOString(),
      }));
    } catch {
      rows = DEMO_ROWS;
    }
  }

  return <OfficerApplicationsClient initialRows={rows} />;
}
