import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const DEMO_STUDENTS = [
  { name: "Aarav Sharma", email: "aarav.sharma@nitb.edu.in", branch: "CSE", cgpa: 8.74, readiness: 81, skills: ["TypeScript", "React", "Next.js", "PostgreSQL"] },
  { name: "Priya Nair", email: "priya.nair@nitb.edu.in", branch: "CSE", cgpa: 9.12, readiness: 88, skills: ["Python", "PyTorch", "FastAPI", "Docker"] },
  { name: "Rohan Verma", email: "rohan.verma@nitb.edu.in", branch: "IT", cgpa: 8.15, readiness: 76, skills: ["Java", "Spring Boot", "AWS", "React"] },
  { name: "Ananya Iyer", email: "ananya.iyer@nitb.edu.in", branch: "ECE", cgpa: 8.45, readiness: 71, skills: ["C++", "Python", "SQL"] },
];

export default async function OfficerStudentsPage() {
  let students = DEMO_STUDENTS;

  try {
    const dbStudents = await prisma.user.findMany({
      where: { role: "STUDENT" },
      include: { studentProfile: true },
      orderBy: { createdAt: "desc" },
    });
    if (dbStudents.length > 0) {
      students = dbStudents.map((u) => ({
        name: u.name,
        email: u.email,
        branch: u.studentProfile?.branch ?? "CSE",
        cgpa: u.studentProfile?.cgpa ?? 0,
        readiness: u.studentProfile?.careerReadinessScore ?? 50,
        skills: u.studentProfile?.skills ?? [],
      }));
    }
  } catch {
    // Fallback to demo list
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Students Directory</h1>
        <p className="text-sm text-muted-foreground">
          View registered students, CGPA eligibility, verified skills, and career readiness scores.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Cohort ({students.length} students)</CardTitle>
          <CardDescription>Real-time readiness & skill inventory</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="pb-3 font-medium">Student</th>
                  <th className="pb-3 font-medium">Branch</th>
                  <th className="pb-3 font-medium">CGPA</th>
                  <th className="pb-3 font-medium">Top Skills</th>
                  <th className="pb-3 font-medium">Readiness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {students.map((s) => (
                  <tr key={s.email}>
                    <td className="py-3">
                      <p className="font-medium">{s.name}</p>
                      <p className="text-xs text-muted-foreground">{s.email}</p>
                    </td>
                    <td className="py-3">{s.branch}</td>
                    <td className="py-3 font-mono">{s.cgpa.toFixed(2)}</td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-1">
                        {s.skills.slice(0, 4).map((sk) => (
                          <Badge key={sk} variant="outline" className="text-[11px]">
                            {sk}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="py-3">
                      <Badge variant={s.readiness >= 80 ? "success" : "secondary"}>{s.readiness}%</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
