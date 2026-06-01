import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.role || !["ADMIN", "SUPERADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [
    totalSurveys,
    activeSurveys,
    totalResponses,
    totalUsers,
    totalCategories,
    recentResponses,
    surveysByStatus,
    responsesByDay,
  ] = await Promise.all([
    prisma.survey.count(),
    prisma.survey.count({ where: { status: "ACTIVE" } }),
    prisma.surveyResponse.count(),
    prisma.user.count(),
    prisma.category.count({ where: { isActive: true } }),
    prisma.surveyResponse.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        survey: { select: { title: true } },
        user: { select: { name: true } },
      },
    }),
    prisma.survey.groupBy({
      by: ["status"],
      _count: true,
    }),
    prisma.$queryRaw`
      SELECT DATE(createdAt) as date, COUNT(*) as count
      FROM SurveyResponse
      WHERE createdAt >= datetime('now', '-7 days')
      GROUP BY DATE(createdAt)
      ORDER BY date ASC
    `,
  ]);

  return NextResponse.json({
    totalSurveys,
    activeSurveys,
    totalResponses,
    totalUsers,
    totalCategories,
    recentResponses,
    surveysByStatus,
    responsesByDay,
  });
}
