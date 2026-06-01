import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import SurveyTaker from "./survey-taker";
import Link from "next/link";

export default async function SurveyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const survey = await prisma.survey.findUnique({
    where: { id },
    include: {
      category: true,
      questions: {
        orderBy: { order: "asc" },
        include: { options: { orderBy: { order: "asc" } } },
      },
      _count: { select: { responses: true } },
    },
  });

  if (!survey) notFound();

  // 아직 시작 전 (예약 시작)
  if (survey.startDate && new Date(survey.startDate) > new Date()) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">⏰</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">아직 시작되지 않은 설문입니다</h1>
          <p className="text-gray-500 mb-2">설문 시작 예정일</p>
          <p className="text-lg font-semibold text-indigo-600 mb-6">
            {new Date(survey.startDate).toLocaleString("ko-KR", {
              year: "numeric", month: "long", day: "numeric",
              hour: "2-digit", minute: "2-digit"
            })}
          </p>
          <Link href="/surveys" className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors">
            다른 설문 보기
          </Link>
        </div>
      </div>
    );
  }

  // 마감 또는 비활성
  if (survey.status !== "ACTIVE") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">🔒</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {survey.status === "CLOSED" ? "종료된 설문입니다" : "현재 참여할 수 없는 설문입니다"}
          </h1>
          {survey.endDate && (
            <p className="text-gray-500 mb-1">
              마감일: {new Date(survey.endDate).toLocaleString("ko-KR", { month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}
            </p>
          )}
          <p className="text-gray-400 text-sm mb-6">소중한 참여에 감��드립니다.</p>
          <Link href="/surveys" className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors">
            다른 설문 보기
          </Link>
        </div>
      </div>
    );
  }

  return <SurveyTaker survey={survey} />;
}
