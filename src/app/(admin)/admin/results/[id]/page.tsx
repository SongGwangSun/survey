import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import ResultsDetail from "./results-detail";

export default async function ResultDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const survey = await prisma.survey.findUnique({
    where: { id },
    include: {
      category: true,
      questions: {
        orderBy: { order: "asc" },
        include: {
          options: { orderBy: { order: "asc" } },
          answers: {
            include: { option: true },
          },
        },
      },
      responses: {
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, email: true } } },
        take: 20,
      },
      _count: { select: { responses: true } },
    },
  });

  if (!survey) notFound();
  return <ResultsDetail survey={survey} />;
}
