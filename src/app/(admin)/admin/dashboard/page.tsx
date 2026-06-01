import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getStatusColor, getStatusLabel, formatDateTime } from "@/lib/utils";
import Link from "next/link";
import {
  FileText, Users, BarChart3, FolderOpen,
  TrendingUp, TrendingDown, ArrowRight, PlusCircle
} from "lucide-react";

export default async function AdminDashboard() {
  const [
    totalSurveys,
    activeSurveys,
    totalResponses,
    totalUsers,
    totalCategories,
    recentSurveys,
    recentResponses,
  ] = await Promise.all([
    prisma.survey.count(),
    prisma.survey.count({ where: { status: "ACTIVE" } }),
    prisma.surveyResponse.count(),
    prisma.user.count(),
    prisma.category.count({ where: { isActive: true } }),
    prisma.survey.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        _count: { select: { responses: true } },
      },
    }),
    prisma.surveyResponse.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: {
        survey: { select: { title: true } },
        user: { select: { name: true } },
      },
    }),
  ]);

  const stats = [
    {
      title: "전체 설문",
      value: totalSurveys,
      icon: FileText,
      color: "text-indigo-600 bg-indigo-50",
      change: "+3",
      trend: "up",
    },
    {
      title: "진행 중",
      value: activeSurveys,
      icon: TrendingUp,
      color: "text-emerald-600 bg-emerald-50",
      change: `${Math.round((activeSurveys / (totalSurveys || 1)) * 100)}%`,
      trend: "up",
    },
    {
      title: "총 응답",
      value: totalResponses,
      icon: BarChart3,
      color: "text-violet-600 bg-violet-50",
      change: "+24",
      trend: "up",
    },
    {
      title: "등록 사용자",
      value: totalUsers,
      icon: Users,
      color: "text-blue-600 bg-blue-50",
      change: "+5",
      trend: "up",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">관리자 대시보드</h1>
          <p className="text-gray-500 mt-1">설문 운영 현황을 한눈에 확인하세요</p>
        </div>
        <Link href="/admin/surveys/new">
          <Button className="gap-2">
            <PlusCircle className="h-4 w-4" />
            새 설문 만들기
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900">{stat.value.toLocaleString()}</p>
                  <div className="flex items-center gap-1 mt-2">
                    {stat.trend === "up" ? (
                      <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <TrendingDown className="h-3.5 w-3.5 text-red-500" />
                    )}
                    <span className="text-xs text-emerald-600 font-medium">{stat.change}</span>
                    <span className="text-xs text-gray-400">이번 주</span>
                  </div>
                </div>
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Recent Surveys */}
        <div className="lg:col-span-3">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">최근 설문</CardTitle>
                <Link href="/admin/surveys">
                  <Button variant="ghost" size="sm" className="gap-1 text-xs">
                    전체 보기 <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {recentSurveys.map((survey) => (
                  <div key={survey.id} className="px-6 py-4 flex items-center gap-4">
                    <div
                      className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: survey.category.color + "20" }}
                    >
                      <FileText className="h-4 w-4" style={{ color: survey.category.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate text-sm">{survey.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {survey.category.name} · {survey._count.responses}명 응답
                      </p>
                    </div>
                    <Badge className={getStatusColor(survey.status)}>
                      {getStatusLabel(survey.status)}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Responses */}
        <div className="lg:col-span-2">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">최근 응답</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {recentResponses.map((r) => (
                  <div key={r.id} className="px-6 py-3">
                    <p className="text-sm font-medium text-gray-900 truncate">{r.survey.title}</p>
                    <div className="flex items-center justify-between mt-0.5">
                      <p className="text-xs text-gray-400">{r.user?.name ?? "익명"}</p>
                      <p className="text-xs text-gray-400">{formatDateTime(r.createdAt)}</p>
                    </div>
                  </div>
                ))}
                {recentResponses.length === 0 && (
                  <div className="px-6 py-8 text-center text-gray-400 text-sm">
                    응답이 없습니다
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { href: "/admin/surveys/new", icon: PlusCircle, label: "새 설문", color: "bg-indigo-50 text-indigo-700 hover:bg-indigo-100" },
          { href: "/admin/categories", icon: FolderOpen, label: "분류 관리", color: "bg-blue-50 text-blue-700 hover:bg-blue-100" },
          { href: "/admin/results", icon: BarChart3, label: "결과 보기", color: "bg-violet-50 text-violet-700 hover:bg-violet-100" },
          { href: "/admin/users", icon: Users, label: "사용자 관리", color: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" },
        ].map((action, i) => (
          <Link key={i} href={action.href}>
            <div className={`rounded-xl p-5 text-center cursor-pointer transition-colors ${action.color}`}>
              <action.icon className="h-7 w-7 mx-auto mb-2" />
              <p className="text-sm font-medium">{action.label}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
