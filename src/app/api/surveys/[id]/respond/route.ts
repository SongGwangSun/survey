import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  // 로그인 없이도 응답 가능 (session은 있을 수도 없을 수도 있음)
  const session = await auth();
  const { id: surveyId } = await params;

  const survey = await prisma.survey.findUnique({ where: { id: surveyId } });
  if (!survey || survey.status !== "ACTIVE") {
    return NextResponse.json({ error: "Survey not available" }, { status: 400 });
  }

  const body = await req.json();
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip");
  const userAgent = req.headers.get("user-agent");

  // 중복 참여 제한: 로그인 사용자만 체크 (비로그인은 IP 기준으로 체크)
  if (!survey.allowMultiple) {
    if (session?.user?.id) {
      const existing = await prisma.surveyResponse.findFirst({
        where: { surveyId, userId: session.user.id },
      });
      if (existing) {
        return NextResponse.json({ error: "Already responded" }, { status: 409 });
      }
    } else if (ip) {
      // 비로그인: 같은 IP에서 1시간 내 중복 방지
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const existing = await prisma.surveyResponse.findFirst({
        where: {
          surveyId,
          userId: null,
          ipAddress: ip,
          createdAt: { gte: oneHourAgo },
        },
      });
      if (existing) {
        return NextResponse.json({ error: "Already responded" }, { status: 409 });
      }
    }
  }

  const response = await prisma.surveyResponse.create({
    data: {
      surveyId,
      // 익명 설문이거나 비로그인이면 userId 없음
      userId: survey.isAnonymous ? null : (session?.user?.id ?? null),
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
