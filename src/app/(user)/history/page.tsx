import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getStatusColor, getStatusLabel, formatDateTime } from "@/lib/utils";
import { CheckCircle2, Clock, ClipboardList } from "lucide-react";

export default async function HistoryPage() {
  const session = await auth();

  const responses = await prisma.surveyResponse.findMany({
    where: { userId: session!.user.id },
    include: {
      survey: {
        include: { category: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">참여 내역</h1>
        <p className="text-gray-500 mt-1">내가 참여한 설문 목록입니다</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm bg-indigo-50">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-indigo-700">{responses.length}</p>
            <p className="text-sm text-indigo-600">총 참여</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-emerald-50">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-emerald-700">
              {responses.filter(r => new Date(r.createdAt).getMonth() === new Date().getMonth()).length}
            </p>
            <p className="text-sm text-emerald-600">이번 달</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-violet-50">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-violet-700">
              {new Set(responses.map(r => r.survey.category.name)).size}
            </p>
            <p className="text-sm text-violet-600">참여 카테고리</p>
          </CardContent>
        </Card>
      </div>

      {/* Response List */}
      <div className="space-y-3">
        {responses.map((response) => (
          <Card key={response.id} className="border border-gray-200 hover:shadow-sm transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span
                        className="inline-block text-xs font-medium px-2 py-0.5 rounded-full text-white mb-1"
                        style={{ backgroundColor: response.survey.category.color }}
                      >
                        {response.survey.category.name}
                      </span>
                      <h3 className="font-semibold text-gray-900">{response.survey.title}</h3>
                      <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{formatDateTime(response.createdAt)}</span>
                        {response.timeSpent && (
                          <span className="ml-2">소요시간: {Math.round(response.timeSpent / 60)}분</span>
                        )}
                      </div>
                    </div>
                    <Badge className={getStatusColor(response.survey.status)}>
                      {getStatusLabel(response.survey.status)}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {responses.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <ClipboardList className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg">참여한 설문이 없습니다</p>
            <p className="text-sm mt-1">
              <Link href="/surveys" className="text-indigo-600 hover:underline">설문 목록</Link>에서 참여해보세요
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
