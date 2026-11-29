import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getStudentDashboardData } from "@/lib/demo-data";
import { calculateSkillMatch, daysUntil } from "@/lib/utils";
import { OpportunitiesClient } from "@/components/student/opportunities-client";

export default async function OpportunitiesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const data = await getStudentDashboardData(session.user.id);
  const studentSkills = data.profile?.skills ?? [];
  const appliedIds = new Set(data.applications.map((a) => a.opportunityId));

  const enriched = data.opportunities.map((opp) => ({
    id: opp.id,
    title: opp.title,
    companyName: opp.company.name,
    type: opp.type,
    workMode: opp.workMode,
    location: opp.location,
    stipendOrSalary: opp.stipendOrSalary,
    minCgpa: opp.minCgpa,
    requiredSkills: opp.requiredSkills,
    description: opp.description,
    daysLeft: daysUntil(opp.deadline),
    matchScore: calculateSkillMatch(studentSkills, opp.requiredSkills).score,
    alreadyApplied: appliedIds.has(opp.id),
  }));

  return <OpportunitiesClient opportunities={enriched} studentSkills={studentSkills} />;
}
