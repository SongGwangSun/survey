import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import SurveyTaker from "./survey-taker";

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
    },
  });

  if (!survey) notFound();
  if (survey.status !== "ACTIVE") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">설문이 종료되었습니다</h1>
          <p className="text-gray-500">이 설문은 현재 참여할 수 없습니다.</p>
        </div>
      </div>
    );
  }

  return <SurveyTaker survey={survey} />;
}
