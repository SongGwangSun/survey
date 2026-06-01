import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const survey = await prisma.survey.findUnique({
    where: { id },
    include: {
      category: true,
      createdBy: { select: { name: true, email: true } },
      questions: {
        orderBy: { order: "asc" },
        include: { options: { orderBy: { order: "asc" } } },
      },
      _count: { select: { responses: true } },
    },
  });

  if (!survey) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(survey);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.role || !["ADMIN", "SUPERADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  // undefined 필드는 업데이트하지 않음 (부분 업데이트 지원)
  const data: Record<string, unknown> = {};
  if (body.title !== undefined)        data.title = body.title;
  if (body.description !== undefined)  data.description = body.description;
  if (body.categoryId !== undefined)   data.categoryId = body.categoryId;
  if (body.status !== undefined)       data.status = body.status;
  if (body.isAnonymous !== undefined)  data.isAnonymous = body.isAnonymous;
  if (body.allowMultiple !== undefined) data.allowMultiple = body.allowMultiple;
  if (body.passcode !== undefined)     data.passcode = body.passcode;
  if (body.targetCount !== undefined)  data.targetCount = body.targetCount;

  // 날짜는 null 허용 (명시적으로 null 전달 시 삭제)
  if ("startDate" in body) {
    data.startDate = body.startDate ? new Date(body.startDate) : null;
  }
  if ("endDate" in body) {
    data.endDate = body.endDate ? new Date(body.endDate) : null;
  }

  const survey = await prisma.survey.update({ where: { id }, data });
  return NextResponse.json(survey);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.role || !["ADMIN", "SUPERADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await prisma.survey.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
