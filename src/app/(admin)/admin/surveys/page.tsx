import { prisma } from "@/lib/db";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getStatusColor, getStatusLabel, formatDate } from "@/lib/utils";
import { PlusCircle, FileText, BarChart3, Pencil, Users } from "lucide-react";
import SurveyActions from "./survey-actions";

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
          <p className="text-gray-500 mt-1">총 {surveys.length}개의 설문</p>
        </div>
        <Link href="/admin/surveys/new">
          <Button className="gap-2">
            <PlusCircle className="h-4 w-4" />
            새 설문 만들기
          </Button>
        </Link>
      </div>

      {/* Status Filter */}
      <div className="flex gap-2 flex-wrap">
        {Object.entries(statusCounts).map(([status, count]) => (
          <span
            key={status}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm bg-white border border-gray-200 text-gray-700 cursor-pointer hover:border-indigo-300 transition-colors"
          >
            {status === "ALL" ? "전체" : getStatusLabel(status)}
            <span className="bg-gray-100 text-gray-600 text-xs px-1.5 py-0.5 rounded-full">{count}</span>
          </span>
        ))}
      </div>

      {/* Survey List */}
      <div className="space-y-3">
        {surveys.map((survey) => (
          <Card key={survey.id} className="border border-gray-200 hover:shadow-sm transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div
                  className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: survey.category.color + "20" }}
                >
                  <FileText className="h-5 w-5" style={{ color: survey.category.color }} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium text-gray-500">{survey.category.name}</span>
                        <Badge className={getStatusColor(survey.status)}>
                          {getStatusLabel(survey.status)}
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-gray-900 truncate text-lg">{survey.title}</h3>
                      {survey.description && (
                        <p className="text-sm text-gray-500 mt-1 line-clamp-1">{survey.description}</p>
                      )}
                    </div>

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

                  <div className="flex items-center gap-5 mt-3 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" />
                      {survey._count.questions}개 문항
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {survey._count.responses}명 응답
                    </span>
                    {survey.startDate && (
                      <span>{formatDate(survey.startDate)} ~ {survey.endDate ? formatDate(survey.endDate) : "종료 없음"}</span>
                    )}
                    {survey.isAnonymous && <span className="text-indigo-500">익명</span>}
                  </div>
                </div>
              </div>
            </CardContent>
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
