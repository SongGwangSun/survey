import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

// 기본값
const DEFAULTS: Record<string, string> = {
  site_title: "SurveyPro",
  site_subtitle: "설문 관리 플랫폼",
  site_description: "분류 생성, 설문 작성, 결과 분석까지 한번에",
  site_primary_color: "#6366f1",
  site_logo_text: "SurveyPro",
  survey_list_title: "설문 참여하기",
  survey_list_description: "현재 진행 중인 설문 목록입니다. 로그인 없이 자유롭게 참여하세요.",
  footer_text: "© 2026 SurveyPro. All rights reserved.",
};

export async function GET() {
  const settings = await prisma.systemSetting.findMany();
  const result: Record<string, string> = { ...DEFAULTS };
  for (const s of settings) {
    result[s.key] = s.value;
  }
  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (session?.user?.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body: Record<string, string> = await req.json();

  await Promise.all(
    Object.entries(body).map(([key, value]) =>
      prisma.systemSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      })
    )
  );

  return NextResponse.json({ success: true });
}
