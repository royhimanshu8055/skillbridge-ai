import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getStudentDashboardData } from "@/lib/demo-data";
import { RoadmapClient } from "@/components/student/roadmap-client";

export default async function SkillRoadmapPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const data = await getStudentDashboardData(session.user.id);
  return <RoadmapClient initialRoadmaps={data.roadmaps} />;
}
