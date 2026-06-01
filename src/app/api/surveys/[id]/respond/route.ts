import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const { id: surveyId } = await params;

  const survey = await prisma.survey.findUnique({ where: { id: surveyId } });
  if (!survey || survey.status !== "ACTIVE") {
    return NextResponse.json({ error: "Survey not available" }, { status: 400 });
  }

  const body = await req.json();
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip");
  const userAgent = req.headers.get("user-agent");

  if (!survey.allowMultiple && session?.user?.id) {
    const existing = await prisma.surveyResponse.findFirst({
      where: { surveyId, userId: session.user.id },
    });
    if (existing) {
      return NextResponse.json({ error: "Already responded" }, { status: 409 });
    }
  }

  const response = await prisma.surveyResponse.create({
    data: {
      surveyId,
      userId: survey.isAnonymous ? null : session?.user?.id,
      ipAddress: ip,
      userAgent,
      timeSpent: body.timeSpent,
      answers: {
        create: body.answers.map((a: {
          questionId: string;
          optionId?: string;
          textValue?: string;
          numValue?: number;
        }) => ({
          questionId: a.questionId,
          optionId: a.optionId ?? null,
          textValue: a.textValue ?? null,
          numValue: a.numValue ?? null,
        })),
      },
    },
  });

  return NextResponse.json({ responseId: response.id });
}
