import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const updateStatusSchema = z.object({
  applicationId: z.string().min(1),
  status: z.enum(["APPLIED", "SHORTLISTED", "INTERVIEWING", "OFFERED", "REJECTED"]),
});

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user || (session.user.role !== "OFFICER" && session.user.role !== "ADMIN")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = updateStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status update" }, { status: 400 });
    }

    try {
      const updated = await prisma.application.update({
        where: { id: parsed.data.applicationId },
        data: { status: parsed.data.status },
        include: { opportunity: { include: { company: true } } },
      });

      await prisma.notification.create({
        data: {
          userId: updated.userId,
          title: `Application ${parsed.data.status}`,
          message: `Your application for ${updated.opportunity.title} at ${updated.opportunity.company.name} is now ${parsed.data.status}.`,
          type:
            parsed.data.status === "OFFERED" || parsed.data.status === "SHORTLISTED"
              ? "SUCCESS"
              : parsed.data.status === "REJECTED"
                ? "WARNING"
                : "INFO",
          link: "/dashboard/applications",
        },
      });

      return NextResponse.json({ application: updated });
    } catch {
      return NextResponse.json({ application: parsed.data, isDemoMode: true });
    }
  } catch {
    return NextResponse.json({ error: "Failed to update application status" }, { status: 500 });
  }
}
