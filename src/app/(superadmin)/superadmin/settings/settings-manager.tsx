"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Save, CheckCircle2, Eye } from "lucide-react";

interface Props {
  initialSettings: Record<string, string>;
}

export default function SystemSettingsManager({ initialSettings }: Props) {
  const [settings, setSettings] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const update = (key: string, value: string) =>
    setSettings(prev => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const PRESET_COLORS = [
    "#6366f1", "#8b5cf6", "#ec4899", "#ef4444",
    "#f97316", "#f59e0b", "#10b981", "#06b6d4", "#3b82f6",
  ];

  return (
    <div className="space-y-6">
      {/* 사이트 기본 정보 */}
      <Card className="border border-gray-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">사이트 기본 정보</CardTitle>
          <p className="text-sm text-gray-500">메인 페이지, 탭 제목에 표시되는 정보입니다</p>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>사이트 이름 (로고 텍스트)</Label>
              <Input
                value={settings.site_logo_text ?? ""}
                onChange={e => update("site_logo_text", e.target.value)}
                placeholder="SurveyPro"
              />
            </div>
            <div className="space-y-2">
              <Label>사이트 제목 (탭 표시)</Label>
              <Input
                value={settings.site_title ?? ""}
                onChange={e => update("site_title", e.target.value)}
                placeholder="SurveyPro | 설문 관리 플랫폼"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>사이트 부제목</Label>
            <Input
              value={settings.site_subtitle ?? ""}
              onChange={e => update("site_subtitle", e.target.value)}
              placeholder="설문 관리 플랫폼"
            />
          </div>
          <div className="space-y-2">
            <Label>사이트 설명 (메타 description)</Label>
            <Textarea
              value={settings.site_description ?? ""}
              onChange={e => update("site_description", e.target.value)}
              placeholder="플랫폼에 대한 설명을 입력하세요"
              className="min-h-[70px]"
            />
          </div>
          <div className="space-y-2">
            <Label>푸터 문구</Label>
            <Input
              value={settings.footer_text ?? ""}
              onChange={e => update("footer_text", e.target.value)}
              placeholder="© 2026 SurveyPro. All rights reserved."
            />
          </div>
        </CardContent>
      </Card>

      {/* 설문 목록 페이지 문구 */}
      <Card className="border border-gray-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">설문 목록 페이지 문구</CardTitle>
          <p className="text-sm text-gray-500">비로그인 사용자가 보는 설문 목록 페이지의 안내 문구입니다</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>페이지 제목</Label>
            <Input
              value={settings.survey_list_title ?? ""}
              onChange={e => update("survey_list_title", e.target.value)}
              placeholder="설문 참여하기"
            />
          </div>
          <div className="space-y-2">
            <Label>페이지 설명</Label>
            <Textarea
              value={settings.survey_list_description ?? ""}
              onChange={e => update("survey_list_description", e.target.value)}
              placeholder="현재 진행 중인 설문 목록입니다."
              className="min-h-[70px]"
            />
          </div>

          {/* Preview */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wide">미리보기</p>
            <h3 className="text-xl font-bold text-gray-900">{settings.survey_list_title || "설문 참여하기"}</h3>
            <p className="text-sm text-gray-500 mt-1">
              {settings.survey_list_description || "현재 진행 중인 설문 목록입니다."}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 색상 테마 */}
      <Card className="border border-gray-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">기본 포인트 색상</CardTitle>
          <p className="text-sm text-gray-500">버튼, 강조 요소 등에 사용되는 기본 색상입니다</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            {PRESET_COLORS.map(color => (
              <button
                key={color}
                onClick={() => update("site_primary_color", color)}
                className={`h-10 w-10 rounded-xl transition-transform hover:scale-110 ${
                  settings.site_primary_color === color
                    ? "ring-2 ring-offset-2 ring-gray-400 scale-110"
                    : ""
                }`}
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={settings.site_primary_color ?? "#6366f1"}
              onChange={e => update("site_primary_color", e.target.value)}
              className="h-10 w-10 rounded-lg cursor-pointer border border-gray-300"
            />
            <div>
              <p className="text-sm font-medium text-gray-700">커스텀 색상</p>
              <p className="text-xs text-gray-400">{settings.site_primary_color ?? "#6366f1"}</p>
            </div>
            {/* Color preview */}
            <div className="flex items-center gap-2 ml-4">
              <button
                className="px-4 py-2 rounded-lg text-white text-sm font-medium"
                style={{ backgroundColor: settings.site_primary_color ?? "#6366f1" }}
              >
                버튼 미리보기
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex items-center justify-between py-2">
        <p className="text-sm text-gray-500">
          변경 사항은 저장 후 즉시 적용됩니다.
        </p>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="gap-2 min-w-[120px]"
          size="lg"
        >
          {saving ? (
            <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : saved ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saving ? "저장 중..." : saved ? "저장됨!" : "설정 저장"}
        </Button>
      </div>
    </div>
  );
}
