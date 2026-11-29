import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getStudentDashboardData } from "@/lib/demo-data";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import { ProfileForm } from "@/components/student/profile-form";

export const dynamic = "force-dynamic";

export default async function StudentProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  let effectiveUserId = session.user.id;
  let userName = session.user.name;
  let userEmail = session.user.email;
  let userImage: string | null = session.user.image ?? null;

  if (await isDatabaseAvailable()) {
    try {
      const dbUser =
        (await prisma.user.findUnique({
          where: { id: session.user.id },
          select: { id: true, name: true, email: true, image: true },
        })) ??
        (await prisma.user.findUnique({
          where: { email: session.user.email.toLowerCase() },
          select: { id: true, name: true, email: true, image: true },
        }));
      if (dbUser) {
        effectiveUserId = dbUser.id;
        userName = dbUser.name;
        userEmail = dbUser.email;
        userImage = dbUser.image;
      }
    } catch {
      // Use session fallback
    }
  }

  const data = await getStudentDashboardData(effectiveUserId);
  const p = data.profile as
    | (typeof data.profile & {
        headline?: string | null;
        workStatus?: string | null;
        companyName?: string | null;
        companyRole?: string | null;
        experienceLevel?: string | null;
        noticePeriod?: string | null;
        coverImage?: string | null;
        cvFileName?: string | null;
        cvData?: string | null;
      })
    | null;

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Professional Profile</h1>
        <p className="text-sm text-muted-foreground">
          Upload your CV to auto-fill your profile, customize your cover & photo, and save permanently.
        </p>
      </div>

      <ProfileForm
        userId={effectiveUserId}
        initialValues={{
          name: userName,
          email: userEmail,
          image: userImage,
          headline: p?.headline ?? "",
          workStatus: p?.workStatus ?? "",
          companyName: p?.companyName ?? "",
          companyRole: p?.companyRole ?? "",
          experienceLevel: p?.experienceLevel ?? "",
          noticePeriod: p?.noticePeriod ?? "",
          phone: p?.phone ?? "",
          location: p?.location ?? "",
          bio: p?.bio ?? "",
          skills: p?.skills ?? [],
          targetRoles: p?.targetRoles ?? [],
          githubUrl: p?.githubUrl ?? "",
          linkedinUrl: p?.linkedinUrl ?? "",
          portfolioUrl: p?.portfolioUrl ?? "",
          coverImage: p?.coverImage ?? null,
          cvFileName: p?.cvFileName ?? null,
          cvData: p?.cvData ?? null,
        }}
        initialCompletion={p?.profileCompletion ?? 45}
        readinessScore={p?.careerReadinessScore ?? 55}
      />
    </div>
  );
}
