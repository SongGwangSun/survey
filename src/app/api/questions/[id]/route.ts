import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.role || !["ADMIN", "SUPERADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  // 선택지 전체 교체 (삭제 후 재생성)
  await prisma.questionOption.deleteMany({ where: { questionId: id } });

  const question = await prisma.question.update({
    where: { id },
    data: {
      text: body.text,
      description: body.description ?? null,
      type: body.type,
      isRequired: body.isRequired ?? true,
      order: body.order ?? undefined,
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

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.role || !["ADMIN", "SUPERADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await prisma.question.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
