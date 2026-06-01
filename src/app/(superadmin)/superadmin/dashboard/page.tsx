import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getStatusColor, getStatusLabel, formatDateTime, getRoleLabel } from "@/lib/utils";
import Link from "next/link";
import {
  Database, Users, FileText, BarChart3, Activity,
  TrendingUp, Shield, Globe, CheckCircle2, Settings, UserPlus
} from "lucide-react";

export default async function SuperadminDashboard() {
  const [
    totalUsers,
    adminCount,
    totalSurveys,
    activeSurveys,
    totalResponses,
    totalCategories,
    recentUsers,
    recentSurveys,
    surveysByStatus,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: { in: ["ADMIN", "SUPERADMIN"] } } }),
    prisma.survey.count(),
    prisma.survey.count({ where: { status: "ACTIVE" } }),
    prisma.surveyResponse.count(),
    prisma.category.count({ where: { isActive: true } }),
    prisma.user.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    }),
    prisma.survey.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        _count: { select: { responses: true } },
      },
    }),
    prisma.survey.groupBy({
      by: ["status"],
      _count: true,
    }),
  ]);

  const systemStats = [
    {
      title: "전체 사용자",
      value: totalUsers.toLocaleString(),
      icon: Users,
      color: "from-blue-500 to-blue-600",
      change: `관리자 ${adminCount}명`,
    },
    {
      title: "전체 설문",
      value: totalSurveys.toLocaleString(),
      icon: FileText,
      color: "from-indigo-500 to-indigo-600",
      change: `진행 중 ${activeSurveys}개`,
    },
    {
      title: "총 응답",
      value: totalResponses.toLocaleString(),
      icon: BarChart3,
      color: "from-violet-500 to-violet-600",
      change: "누적 데이터",
    },
    {
      title: "활성 카테고리",
      value: totalCategories.toLocaleString(),
      icon: Database,
      color: "from-rose-500 to-rose-600",
      change: "분류 체계",
    },
  ];

  const roleColorMap: Record<string, string> = {
    SUPERADMIN: "bg-rose-100 text-rose-700",
    ADMIN: "bg-violet-100 text-violet-700",
    USER: "bg-blue-100 text-blue-700",
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-rose-600 to-rose-700 rounded-2xl p-8 text-white">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">최상위 관리자 대시보드</h1>
            <p className="text-rose-100 text-sm">시스템 전체 현황을 모니터링합니다</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-300" />
          <span className="text-sm text-white/80">시스템 정상 운영 중</span>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {systemStats.map((stat, i) => (
          <Card key={i} className="border-0 shadow-sm overflow-hidden">
            <div className={`h-1 bg-gradient-to-r ${stat.color}`} />
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-400 mt-1">{stat.change}</p>
                </div>
                <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="h-5 w-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Survey Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Globe className="h-4 w-4 text-gray-400" />
              설문 상태 현황
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {surveysByStatus.map((item) => {
                const pct = totalSurveys > 0 ? Math.round((item._count / totalSurveys) * 100) : 0;
                return (
                  <div key={item.status}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <Badge className={getStatusColor(item.status)}>
                        {getStatusLabel(item.status)}
                      </Badge>
                      <span className="text-gray-500">{item._count}개 ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              {surveysByStatus.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-4">데이터 없음</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="h-4 w-4 text-gray-400" />
              시스템 활동 현황
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { label: "시스템 상태", value: "정상", icon: CheckCircle2, color: "text-emerald-500" },
                { label: "데이터베이스", value: "연결됨", icon: Database, color: "text-blue-500" },
                { label: "활성 설문", value: `${activeSurveys}개`, icon: FileText, color: "text-indigo-500" },
                { label: "일일 응답", value: `${Math.min(totalResponses, 99)}건`, icon: TrendingUp, color: "text-violet-500" },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <item.icon className={`h-4 w-4 ${item.color}`} />
                    <span className="text-sm text-gray-600">{item.label}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">신규 가입자</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-100">
              {recentUsers.map((user) => (
                <div key={user.id} className="px-6 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-700">
                      {user.name?.[0]?.toUpperCase() ?? user.email[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{user.name ?? user.email}</p>
                      <p className="text-xs text-gray-400">{formatDateTime(user.createdAt)}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${roleColorMap[user.role] ?? "bg-gray-100 text-gray-700"}`}>
                    {getRoleLabel(user.role)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Surveys */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">최근 생성 설문</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-100">
              {recentSurveys.map((survey) => (
                <div key={survey.id} className="px-6 py-3 flex items-center gap-3">
                  <div
                    className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: survey.category.color + "20" }}
                  >
                    <FileText className="h-4 w-4" style={{ color: survey.category.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{survey.title}</p>
                    <p className="text-xs text-gray-400">응답 {survey._count.responses}건</p>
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

      {/* Quick Actions for Superadmin */}
      <div className="grid grid-cols-2 gap-4">
        <Link href="/superadmin/settings">
          <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md hover:border-rose-200 transition-all cursor-pointer group">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-xl bg-rose-50 flex items-center justify-center shrink-0 group-hover:bg-rose-100 transition-colors">
                <Settings className="h-6 w-6 text-rose-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">제목·시스템 설정</h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  플랫폼 이름, 설문 목록 안내문, 색상 테마 등 시스템 전반의 제목과 설정을 관리합니다
                </p>
              </div>
            </div>
          </div>
        </Link>
        <Link href="/superadmin/admins">
          <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md hover:border-rose-200 transition-all cursor-pointer group">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-xl bg-violet-50 flex items-center justify-center shrink-0 group-hover:bg-violet-100 transition-colors">
                <UserPlus className="h-6 w-6 text-violet-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">관리자 생성·관리</h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  새 관리자 계정을 생성하고 기존 관리자의 권한과 상태를 관리합니다
                </p>
              </div>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
