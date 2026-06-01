import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import SurveyBuilder from "../../survey-builder";

export default async function EditSurveyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [survey, categories] = await Promise.all([
    prisma.survey.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { order: "asc" },
          include: { options: { orderBy: { order: "asc" } } },
        },
      },
    }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { order: "asc" } }),
  ]);

  if (!survey) notFound();

  const initialSurvey = {
    id: survey.id,
    title: survey.title,
    description: survey.description,
    categoryId: survey.categoryId,
    isAnonymous: survey.isAnonymous,
    allowMultiple: survey.allowMultiple,
    // 게시 설정 필드도 전달
    passcode: survey.passcode,
    startDate: survey.startDate,
    endDate: survey.endDate,
    targetCount: survey.targetCount,
    questions: survey.questions.map(q => ({
      id: q.id,
      text: q.text,
      description: q.description ?? "",
      type: q.type,
      isRequired: q.isRequired,
      order: q.order,
      options: q.options.map(o => ({ text: o.text })),
    })),
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-2xl font-bold text-gray-900">설문 편집</h1>
        </div>
        <p className="text-gray-500">{survey.title}</p>
      </div>
      <SurveyBuilder categories={categories} initialSurvey={initialSurvey} />
    </div>
  );
}
