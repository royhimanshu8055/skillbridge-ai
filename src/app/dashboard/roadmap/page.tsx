import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getStudentDashboardData } from "@/lib/demo-data";
import { RoadmapClient } from "@/components/student/roadmap-client";

export default async function SkillRoadmapPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const data = await getStudentDashboardData(session.user.id);
  const profile = data.profile as
    | (NonNullable<typeof data.profile> & { cvFileName?: string | null })
    | null;

  return (
    <RoadmapClient
      initialRoadmaps={data.roadmaps}
      profileSkills={profile?.skills ?? []}
      cvFileName={profile?.cvFileName ?? null}
    />
  );
}
