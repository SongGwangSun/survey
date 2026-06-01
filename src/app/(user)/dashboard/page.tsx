import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getStatusColor, getStatusLabel, formatDateTime } from "@/lib/utils";
import { ArrowRight, ClipboardList, Clock, CheckCircle2, TrendingUp } from "lucide-react";

export default async function UserDashboard() {
  const session = await auth();

  const [activeSurveys, recentResponses, totalResponses] = await Promise.all([
    prisma.survey.findMany({
      where: { status: "ACTIVE" },
      include: {
        category: true,
        _count: { select: { responses: true, questions: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.surveyResponse.findMany({
      where: { userId: session!.user.id },
      include: {
        survey: { select: { title: true, status: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.surveyResponse.count({
      where: { userId: session!.user.id },
    }),
  ]);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-8 text-white">
        <h1 className="text-2xl font-bold mb-1">안녕하세요, {session!.user.name}님 👋</h1>
        <p className="text-indigo-100">오늘도 소중한 의견을 나눠주세요.</p>
        <div className="flex gap-6 mt-6">
          <div>
            <p className="text-3xl font-bold">{totalResponses}</p>
            <p className="text-indigo-200 text-sm mt-1">총 참여 설문</p>
          </div>
          <div>
            <p className="text-3xl font-bold">{activeSurveys.length}</p>
            <p className="text-indigo-200 text-sm mt-1">참여 가능 설문</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: ClipboardList, label: "총 참여", value: totalResponses, color: "text-indigo-600 bg-indigo-50" },
          { icon: Clock, label: "진행 중인 설문", value: activeSurveys.length, color: "text-emerald-600 bg-emerald-50" },
          { icon: CheckCircle2, label: "이번 달 참여", value: recentResponses.filter(r => new Date(r.createdAt).getMonth() === new Date().getMonth()).length, color: "text-blue-600 bg-blue-50" },
          { icon: TrendingUp, label: "연속 참여일", value: "7", color: "text-violet-600 bg-violet-50" },
        ].map((stat, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="p-5">
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${stat.color} mb-3`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500 mt-0.5">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Surveys */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">참여 가능한 설문</h2>
            <Link href="/surveys">
              <Button variant="ghost" size="sm" className="gap-1">
                전체 보기 <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {activeSurveys.slice(0, 4).map((survey) => (
              <Card key={survey.id} className="border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="inline-block h-2 w-2 rounded-full"
                          style={{ backgroundColor: survey.category.color }}
                        />
                        <span className="text-xs text-gray-500">{survey.category.name}</span>
                      </div>
                      <h3 className="font-semibold text-gray-900 truncate">{survey.title}</h3>
                      {survey.description && (
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{survey.description}</p>
                      )}
                      <div className="flex items-center gap-4 mt-3">
                        <span className="text-xs text-gray-400">{survey._count.questions}개 문항</span>
                        <span className="text-xs text-gray-400">{survey._count.responses}명 참여</span>
                      </div>
                    </div>
                    <Link href={`/survey/${survey.id}`}>
                      <Button size="sm" className="shrink-0">참여하기</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
            {activeSurveys.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                <ClipboardList className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>현재 참여 가능한 설문이 없습니다.</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">최근 참여 내역</h2>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-0">
              {recentResponses.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {recentResponses.map((response) => (
                    <div key={response.id} className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 mt-0.5">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {response.survey.title}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {formatDateTime(response.createdAt)}
                          </p>
                        </div>
                        <Badge variant={response.survey.status === "ACTIVE" ? "success" : "secondary"} className="text-xs shrink-0">
                          {getStatusLabel(response.survey.status)}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 text-gray-400 px-5">
                  <Clock className="h-10 w-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">참여 내역이 없습니다</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
