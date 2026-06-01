import { prisma } from "@/lib/db";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { ClipboardList, Calendar, Users, Lock, Globe } from "lucide-react";

export default async function SurveysPage() {
  const [surveys, categories] = await Promise.all([
    prisma.survey.findMany({
      where: { status: "ACTIVE" },
      include: {
        category: true,
        _count: { select: { responses: true, questions: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { order: "asc" } }),
  ]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">설문 목록</h1>
        <p className="text-gray-500 mt-1">현재 참여 가능한 설문을 확인하세요</p>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        <span className="inline-flex items-center px-4 py-2 rounded-full text-sm bg-indigo-600 text-white font-medium">
          전체 ({surveys.length})
        </span>
        {categories.map((cat) => (
          <span
            key={cat.id}
            className="inline-flex items-center px-4 py-2 rounded-full text-sm bg-white border border-gray-200 text-gray-700 hover:border-indigo-300 cursor-pointer transition-colors"
          >
            {cat.name}
          </span>
        ))}
      </div>

      {/* Survey Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {surveys.map((survey) => (
          <Card key={survey.id} className="hover:shadow-md transition-all border border-gray-200 hover:border-indigo-200">
            <CardContent className="p-6">
              {/* Category Badge */}
              <div className="flex items-center justify-between mb-4">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-white"
                  style={{ backgroundColor: survey.category.color }}
                >
                  {survey.category.name}
                </span>
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  {survey.isAnonymous ? (
                    <><Globe className="h-3.5 w-3.5" /> 익명</>
                  ) : (
                    <><Lock className="h-3.5 w-3.5" /> 실명</>
                  )}
                </div>
              </div>

              <h3 className="font-semibold text-gray-900 text-lg mb-2 line-clamp-2">{survey.title}</h3>
              {survey.description && (
                <p className="text-sm text-gray-500 mb-4 line-clamp-2">{survey.description}</p>
              )}

              <div className="flex items-center justify-between text-xs text-gray-400 mb-4">
                <span className="flex items-center gap-1">
                  <ClipboardList className="h-3.5 w-3.5" />
                  {survey._count.questions}개 문항
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {survey._count.responses}명 참여
                </span>
                {survey.endDate && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(survey.endDate)} 마감
                  </span>
                )}
              </div>

              <Link href={`/survey/${survey.id}`} className="block">
                <Button className="w-full">참여하기</Button>
              </Link>
            </CardContent>
          </Card>
        ))}

        {surveys.length === 0 && (
          <div className="col-span-3 text-center py-20 text-gray-400">
            <ClipboardList className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg">현재 참여 가능한 설문이 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}
