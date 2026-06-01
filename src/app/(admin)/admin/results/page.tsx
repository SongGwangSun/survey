import { prisma } from "@/lib/db";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getStatusColor, getStatusLabel } from "@/lib/utils";
import { BarChart3, Users, FileText, ArrowRight } from "lucide-react";

export default async function ResultsPage() {
  const surveys = await prisma.survey.findMany({
    include: {
      category: true,
      _count: { select: { responses: true, questions: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">결과 분석</h1>
        <p className="text-gray-500 mt-1">설문별 응답 ���과를 분석하세요</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {surveys.map((survey) => (
          <Card key={survey.id} className="border border-gray-200 hover:shadow-sm transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div
                  className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: survey.category.color + "20" }}
                >
                  <BarChart3 className="h-5 w-5" style={{ color: survey.category.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs text-gray-500">{survey.category.name}</span>
                    <Badge className={getStatusColor(survey.status)}>
                      {getStatusLabel(survey.status)}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-gray-900 truncate">{survey.title}</h3>
                </div>
                <div className="flex items-center gap-6 text-sm text-gray-500 shrink-0">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-4 w-4" />
                    <strong className="text-gray-900">{survey._count.responses}</strong>
                    명 응답
                  </span>
                  <span className="flex items-center gap-1.5">
                    <FileText className="h-4 w-4" />
                    <strong className="text-gray-900">{survey._count.questions}</strong>
                    개 문항
                  </span>
                  <Link href={`/admin/results/${survey.id}`}>
                    <Button size="sm" className="gap-1">
                      결과 보기 <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {surveys.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <BarChart3 className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <p>분석할 설문이 없습니다</p>
          </div>
        )}
      </div>
    </div>
  );
}
