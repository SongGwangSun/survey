import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.role || !["ADMIN", "SUPERADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: surveyId } = await params;
  const body = await req.json();

  const lastQuestion = await prisma.question.findFirst({
    where: { surveyId },
    orderBy: { order: "desc" },
  });

  const question = await prisma.question.create({
    data: {
      surveyId,
      text: body.text,
      description: body.description,
      type: body.type,
      order: (lastQuestion?.order ?? 0) + 1,
      isRequired: body.isRequired ?? true,
      options: body.options?.length > 0
        ? {
            create: body.options.map((opt: { text: string }, i: number) => ({
              text: opt.text,
              order: i + 1,
            })),
          }
        : undefined,
    },
    include: { options: { orderBy: { order: "asc" } } },
  });

  return NextResponse.json(question);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.role || !["ADMIN", "SUPERADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: surveyId } = await params;
  const { questions } = await req.json();

  await prisma.$transaction(
    questions.map((q: { id: string; order: number }) =>
      prisma.question.update({ where: { id: q.id }, data: { order: q.order } })
    )
  );

  return NextResponse.json({ success: true });
}
