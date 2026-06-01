import { prisma } from "@/lib/db";
import SystemSettingsManager from "./settings-manager";
import { Settings, Type, Globe, Palette } from "lucide-react";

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

export default async function SettingsPage() {
  const rows = await prisma.systemSetting.findMany();
  const settings: Record<string, string> = { ...DEFAULTS };
  for (const r of rows) {
    settings[r.key] = r.value;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">시스템 설정</h1>
        <p className="text-gray-500 mt-1">플랫폼 전역 제목, 설명, 색상을 관리합니다</p>
      </div>

      {/* Section previews */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { icon: Type, label: "사이트 제목·설명", desc: "플랫폼 브랜드 이름과 설명" },
          { icon: Globe, label: "설문 목록 텍스트", desc: "사용자가 보는 설문 페이지 안내문" },
          { icon: Palette, label: "색상 테마", desc: "기본 포인트 색상 설정" },
        ].map((item, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="h-9 w-9 rounded-lg bg-rose-50 flex items-center justify-center mb-3">
              <item.icon className="h-5 w-5 text-rose-600" />
            </div>
            <p className="font-medium text-gray-900 text-sm">{item.label}</p>
            <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
          </div>
        ))}
      </div>

      <SystemSettingsManager initialSettings={settings} />
    </div>
  );
}
