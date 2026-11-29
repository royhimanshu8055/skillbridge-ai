import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createOppSchema = z.object({
  title: z.string().min(3),
  companyName: z.string().min(2),
  type: z.enum(["INTERNSHIP", "FULL_TIME"]),
  workMode: z.enum(["REMOTE", "HYBRID", "ONSITE"]),
  location: z.string().min(2),
  stipendOrSalary: z.string().min(2),
  minCgpa: z.coerce.number().min(0).max(10),
  requiredSkills: z.array(z.string()),
  description: z.string().min(10),
  deadlineDays: z.coerce.number().int().min(1).max(180).default(14),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || (session.user.role !== "OFFICER" && session.user.role !== "ADMIN")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = createOppSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
    }

    const d = parsed.data;
    try {
      let company = await prisma.company.findFirst({
        where: { name: { equals: d.companyName, mode: "insensitive" } },
      });
      if (!company) {
        company = await prisma.company.create({
          data: {
            name: d.companyName,
            industry: "Technology",
            location: d.location,
            collegeId: session.user.collegeId,
          },
        });
      }

      const opp = await prisma.opportunity.create({
        data: {
          title: d.title,
          companyId: company.id,
          type: d.type,
          workMode: d.workMode,
          location: d.location,
          stipendOrSalary: d.stipendOrSalary,
          minCgpa: d.minCgpa,
          requiredSkills: d.requiredSkills,
          description: d.description,
          deadline: new Date(Date.now() + d.deadlineDays * 86400000),
          collegeId: session.user.collegeId,
        },
        include: { company: true },
      });

      return NextResponse.json({ opportunity: opp }, { status: 201 });
    } catch {
      return NextResponse.json(
        {
          opportunity: {
            id: `demo-opp-${Date.now()}`,
            ...d,
            company: { name: d.companyName },
          },
          isDemoMode: true,
        },
        { status: 201 }
      );
    }
  } catch {
    return NextResponse.json({ error: "Failed to create opportunity" }, { status: 500 });
  }
}
