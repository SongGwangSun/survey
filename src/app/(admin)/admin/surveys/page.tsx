import { prisma } from "@/lib/db";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getStatusColor, getStatusLabel, formatDate } from "@/lib/utils";
import {
  PlusCircle, FileText, BarChart3, Pencil,
  Users, Calendar, Clock, Hash, Globe, Lock
} from "lucide-react";
import SurveyActions from "./survey-actions";
import SurveySettingsPanel from "./survey-settings-panel";

export default async function AdminSurveysPage() {
  const surveys = await prisma.survey.findMany({
    include: {
      category: true,
      _count: { select: { responses: true, questions: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const statusCounts = {
    ALL: surveys.length,
    DRAFT: surveys.filter(s => s.status === "DRAFT").length,
    ACTIVE: surveys.filter(s => s.status === "ACTIVE").length,
    CLOSED: surveys.filter(s => s.status === "CLOSED").length,
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">설문 관리</h1>
          <p className="text-gray-500 mt-1">총 {surveys.length}개의 설문 · 각 설문의 개별 설정을 관리하세요</p>
        </div>
        <Link href="/admin/surveys/new">
          <Button className="gap-2">
            <PlusCircle className="h-4 w-4" />
            새 설문 만들기
          </Button>
        </Link>
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "전체", count: statusCounts.ALL, color: "bg-gray-100 text-gray-700", dot: "bg-gray-400" },
          { label: "초안", count: statusCounts.DRAFT, color: "bg-gray-50 text-gray-600 border border-gray-200", dot: "bg-gray-400" },
          { label: "진행 중", count: statusCounts.ACTIVE, color: "bg-emerald-50 text-emerald-700 border border-emerald-200", dot: "bg-emerald-500" },
          { label: "마감", count: statusCounts.CLOSED, color: "bg-red-50 text-red-600 border border-red-200", dot: "bg-red-400" },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl px-4 py-3 ${s.color}`}>
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${s.dot}`} />
              <span className="text-sm font-medium">{s.label}</span>
            </div>
            <p className="text-2xl font-bold mt-1">{s.count}</p>
          </div>
        ))}
      </div>

      {/* Survey List */}
      <div className="space-y-3">
        {surveys.map((survey) => (
          <Card
            key={survey.id}
            className="border border-gray-200 hover:border-gray-300 transition-all overflow-hidden"
          >
            {/* 상단: 기본 정보 */}
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div
                  className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                  style={{ backgroundColor: survey.category.color + "20" }}
                >
                  <FileText className="h-5 w-5" style={{ color: survey.category.color }} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    {/* 제목 & 메타 */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-xs font-medium text-gray-500">{survey.category.name}</span>
                        <Badge className={getStatusColor(survey.status)}>
                          {getStatusLabel(survey.status)}
                        </Badge>
                        {survey.isAnonymous && (
                          <span className="inline-flex items-center gap-0.5 text-xs text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
                            <Globe className="h-3 w-3" /> 익명
                          </span>
                        )}
                        {survey.passcode && (
                          <span className="inline-flex items-center gap-0.5 text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                            <Lock className="h-3 w-3" /> 비밀번호
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-gray-900 truncate text-lg">{survey.title}</h3>
                      {survey.description && (
                        <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{survey.description}</p>
                      )}
                    </div>

                    {/* 액션 버튼 */}
                    <div className="flex items-center gap-2 shrink-0">
                      <Link href={`/admin/surveys/${survey.id}/edit`}>
                        <Button variant="outline" size="sm" className="gap-1">
                          <Pencil className="h-3.5 w-3.5" /> 편집
                        </Button>
                      </Link>
                      <Link href={`/admin/results/${survey.id}`}>
                        <Button variant="ghost" size="sm" className="gap-1">
                          <BarChart3 className="h-3.5 w-3.5" /> 결과
                        </Button>
                      </Link>
                      <SurveyActions surveyId={survey.id} currentStatus={survey.status} />
                    </div>
                  </div>

                  {/* 하단 메타 정보 */}
                  <div className="flex items-center gap-4 mt-3 flex-wrap">
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <FileText className="h-3.5 w-3.5" />
                      {survey._count.questions}개 문항
                    </span>
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Users className="h-3.5 w-3.5" />
                      {survey._count.responses}명 응답
                      {survey.targetCount && (
                        <span className="text-gray-300">/ {survey.targetCount}명 목표</span>
                      )}
                    </span>
                    {survey.startDate && (
                      <span className="flex items-center gap-1 text-xs text-blue-500">
                        <Clock className="h-3.5 w-3.5" />
                        시작: {formatDate(survey.startDate)}
                      </span>
                    )}
                    {survey.endDate && (
                      <span className="flex items-center gap-1 text-xs text-amber-600">
                        <Calendar className="h-3.5 w-3.5" />
                        마감: {formatDate(survey.endDate)}
                      </span>
                    )}
                    {survey.targetCount && !survey.endDate && (
                      <span className="flex items-center gap-1 text-xs text-indigo-500">
                        <Hash className="h-3.5 w-3.5" />
                        {survey.targetCount}명 달성 시 자동 마감
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>

            {/* 하단: 개별 설정 패널 (접기/펼치기) */}
            <SurveySettingsPanel
              survey={{
                id: survey.id,
                title: survey.title,
                status: survey.status,
                startDate: survey.startDate,
                endDate: survey.endDate,
                targetCount: survey.targetCount,
                passcode: survey.passcode,
                isAnonymous: survey.isAnonymous,
                allowMultiple: survey.allowMultiple,
                _count: { responses: survey._count.responses },
              }}
            />
          </Card>
        ))}

        {surveys.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <FileText className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg">설문이 없습니다</p>
            <Link href="/admin/surveys/new" className="mt-4 inline-block">
              <Button>첫 설문 만들기</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
