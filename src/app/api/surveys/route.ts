import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const categoryId = searchParams.get("categoryId");
  const status = searchParams.get("status");
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "12");

  const where: Record<string, unknown> = {};
  if (categoryId) where.categoryId = categoryId;
  if (status) where.status = status;
  else where.status = "ACTIVE";

  const [surveys, total] = await Promise.all([
    prisma.survey.findMany({
      where,
      include: {
        category: true,
        createdBy: { select: { name: true } },
        _count: { select: { responses: true, questions: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.survey.count({ where }),
  ]);

  return NextResponse.json({ surveys, total, page, limit });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.role || !["ADMIN", "SUPERADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const survey = await prisma.survey.create({
    data: {
      title: body.title,
      description: body.description,
      categoryId: body.categoryId,
      createdById: session.user.id!,
      isAnonymous: body.isAnonymous ?? false,
      allowMultiple: body.allowMultiple ?? false,
      startDate: body.startDate ? new Date(body.startDate) : null,
      endDate: body.endDate ? new Date(body.endDate) : null,
      targetCount: body.targetCount ?? null,
      passcode: body.passcode ?? null,
    },
  });

  return NextResponse.json(survey);
}
