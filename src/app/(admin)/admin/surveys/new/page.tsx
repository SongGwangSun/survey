import { prisma } from "@/lib/db";
import SurveyBuilder from "../survey-builder";

export default async function NewSurveyPage() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
  });

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">새 설문 만들기</h1>
        <p className="text-gray-500 mt-1">설문 정보와 문항을 설정하세요</p>
      </div>
      <SurveyBuilder categories={categories} />
    </div>
  );
}
