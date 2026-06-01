import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AnalyticsCharts from "./analytics-charts";

export default async function AnalyticsPage() {
  const [
    userGrowth,
    surveysByCategory,
    responseStats,
    topSurveys,
  ] = await Promise.all([
    // Users by month (last 6 months)
    prisma.$queryRaw<{ month: string; count: bigint }[]>`
      SELECT strftime('%Y-%m', createdAt) as month, COUNT(*) as count
      FROM User
      WHERE createdAt >= datetime('now', '-6 months')
      GROUP BY month
      ORDER BY month ASC
    `,
    // Surveys by category
    prisma.category.findMany({
      include: {
        _count: { select: { surveys: true } },
      },
      where: { isActive: true },
    }),
    // Response stats by day (last 14 days)
    prisma.$queryRaw<{ date: string; count: bigint }[]>`
      SELECT DATE(createdAt) as date, COUNT(*) as count
      FROM SurveyResponse
      WHERE createdAt >= datetime('now', '-14 days')
      GROUP BY DATE(createdAt)
      ORDER BY date ASC
    `,
    // Top surveys by responses
    prisma.survey.findMany({
      take: 5,
      orderBy: {
        responses: { _count: "desc" },
      },
      include: {
        category: true,
        _count: { select: { responses: true } },
      },
    }),
  ]);

  const userGrowthData = (userGrowth as { month: string; count: bigint }[]).map(r => ({
    month: r.month,
    count: Number(r.count),
  }));

  const categoryData = surveysByCategory.map(c => ({
    name: c.name,
    count: c._count.surveys,
    color: c.color,
  }));

  const responseData = (responseStats as { date: string; count: bigint }[]).map(r => ({
    date: r.date,
    count: Number(r.count),
  }));

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">전체 통계</h1>
        <p className="text-gray-500 mt-1">플랫폼 전체 데이터를 분석합니다</p>
      </div>

      {/* Top Surveys */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">인기 설문 TOP 5</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {topSurveys.map((survey, i) => {
              const maxCount = topSurveys[0]?._count.responses ?? 1;
              const pct = (survey._count.responses / maxCount) * 100;
              return (
                <div key={survey.id} className="flex items-center gap-4">
                  <span className="text-sm font-bold text-gray-400 w-5">#{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900 truncate max-w-xs">{survey.title}</span>
                      <span className="text-sm text-gray-500 shrink-0">{survey._count.responses}명</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: survey.category.color }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
            {topSurveys.length === 0 && (
              <p className="text-gray-400 text-sm text-center py-4">데이터 없음</p>
            )}
          </div>
        </CardContent>
      </Card>

      <AnalyticsCharts
        userGrowthData={userGrowthData}
        categoryData={categoryData}
        responseData={responseData}
      />
    </div>
  );
}
