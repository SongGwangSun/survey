import { prisma } from "@/lib/db";
import CategoryManager from "./category-manager";

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
    include: { _count: { select: { surveys: true } } },
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">분류 관리</h1>
        <p className="text-gray-500 mt-1">설문 카테고리를 관리하세요</p>
      </div>
      <CategoryManager categories={categories} />
    </div>
  );
}
