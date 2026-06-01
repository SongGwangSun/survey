import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
    include: {
      _count: { select: { surveys: true } },
    },
  });
  return NextResponse.json(categories);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.role || !["ADMIN", "SUPERADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const last = await prisma.category.findFirst({ orderBy: { order: "desc" } });

  const category = await prisma.category.create({
    data: {
      name: body.name,
      description: body.description,
      color: body.color ?? "#6366f1",
      icon: body.icon,
      order: (last?.order ?? 0) + 1,
    },
  });

  return NextResponse.json(category);
}
