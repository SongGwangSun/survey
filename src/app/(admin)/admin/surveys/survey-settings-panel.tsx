"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Settings2, X, Save, PlayCircle, StopCircle, Clock,
  Lock, Hash, Calendar, AlertCircle, CheckCircle2,
  ChevronDown, ChevronUp, Infinity
} from "lucide-react";

interface SurveySettingsPanelProps {
  survey: {
    id: string;
    title: string;
    status: string;
    startDate: Date | null;
    endDate: Date | null;
    targetCount: number | null;
    passcode: string | null;
    isAnonymous: boolean;
    allowMultiple: boolean;
    _count: { responses: number };
  };
}

type EndType = "none" | "date" | "count";
type StartType = "immediate" | "scheduled";

function toDatetimeLocal(date: Date | null): string {
  if (!date) return "";
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function SurveySettingsPanel({ survey }: SurveySettingsPanelProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // 게시 전 설정
  const [passcode, setPasscode] = useState(survey.passcode ?? "");
  const [usePasscode, setUsePasscode] = useState(!!survey.passcode);
  const [targetCount, setTargetCount] = useState(survey.targetCount?.toString() ?? "");
  const [isAnonymous, setIsAnonymous] = useState(survey.isAnonymous);
  const [allowMultiple, setAllowMultiple] = useState(survey.allowMultiple);

  // 시작 설정
  const [startType, setStartType] = useState<StartType>(
    survey.startDate && new Date(survey.startDate) > new Date() ? "scheduled" : "immediate"
  );
  const [startDate, setStartDate] = useState(toDatetimeLocal(survey.startDate));

  // 종료 설정
  const [endType, setEndType] = useState<EndType>(
    survey.endDate ? "date" : survey.targetCount ? "count" : "none"
  );
  const [endDate, setEndDate] = useState(toDatetimeLocal(survey.endDate));
  const [endCount, setEndCount] = useState(survey.targetCount?.toString() ?? "");

  const handleSave = async () => {
    setSaving(true);

    const body: Record<string, unknown> = {
      isAnonymous,
      allowMultiple,
      passcode: usePasscode && passcode.trim() ? passcode.trim() : null,
      startDate: startType === "scheduled" && startDate ? startDate : null,
      endDate: endType === "date" && endDate ? endDate : null,
      targetCount:
        endType === "count" && endCount
          ? parseInt(endCount)
          : targetCount
          ? parseInt(targetCount)
          : null,
    };

    await fetch(`/api/surveys/${survey.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setSaving(false);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      router.refresh();
    }, 1200);
  };

  const progressPct =
    survey.targetCount && survey.targetCount > 0
      ? Math.min(100, Math.round((survey._count.responses / survey.targetCount) * 100))
      : null;

  return (
    <div className="border-t border-gray-100">
      {/* Toggle button */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-3 text-sm text-gray-500 hover:text-indigo-600 hover:bg-indigo-50/50 transition-colors"
      >
        <span className="flex items-center gap-2 font-medium">
          <Settings2 className="h-4 w-4" />
          개별 설정
          {/* 설정 요약 배지들 */}
          <span className="flex items-center gap-1.5 ml-2">
            {survey.startDate && (
              <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full border border-blue-200">
                시작: {new Date(survey.startDate).toLocaleDateString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
            {survey.endDate && (
              <span className="text-xs bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full border border-amber-200">
                마감: {new Date(survey.endDate).toLocaleDateString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
            {survey.passcode && (
              <span className="text-xs bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full border border-purple-200">
                🔐 비밀번호
              </span>
            )}
            {survey.targetCount && (
              <span className="text-xs bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full border border-emerald-200">
                목표 {survey.targetCount.toLocaleString()}명
              </span>
            )}
          </span>
        </span>
        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>

      {/* Panel Content */}
      {open && (
        <div className="px-5 pb-5 bg-gray-50/50 border-t border-gray-100">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">

            {/* ── 섹션 1: 게시 전 설정 ── */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <div className="h-6 w-6 rounded-md bg-slate-100 flex items-center justify-center">
                  <Lock className="h-3.5 w-3.5 text-slate-600" />
                </div>
                <h4 className="font-semibold text-gray-900 text-sm">게시 전 설정</h4>
              </div>
              <p className="text-xs text-gray-400 -mt-3">설문 공개 전 접근 방식을 설정합니다</p>

              {/* 비밀번호 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs">비밀번호 보호</Label>
                  <Switch
                    checked={usePasscode}
                    onCheckedChange={(v) => { setUsePasscode(v); if (!v) setPasscode(""); }}
                  />
                </div>
                {usePasscode && (
                  <Input
                    placeholder="접근 비밀번호 입력"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    type="text"
                    className="text-sm h-8"
                  />
                )}
                <p className="text-xs text-gray-400">설정 시 참여 전 비밀번호 입력 필요</p>
              </div>

              {/* 목표 응답수 */}
              <div className="space-y-2">
                <Label className="text-xs flex items-center gap-1">
                  <Hash className="h-3 w-3" /> 목표 응답 수
                </Label>
                <div className="relative">
                  <Input
                    placeholder="제한 없음"
                    value={targetCount}
                    onChange={(e) => setTargetCount(e.target.value.replace(/\D/, ""))}
                    className="text-sm h-8 pr-8"
                  />
                  {targetCount && (
                    <button
                      onClick={() => setTargetCount("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                {progressPct !== null && (
                  <div>
                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                      <span>현재 {survey._count.responses}명</span>
                      <span>{progressPct}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 응답 설정 */}
              <div className="space-y-3 pt-1 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <Label className="text-xs">익명 응답</Label>
                  <Switch checked={isAnonymous} onCheckedChange={setIsAnonymous} />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-xs">중복 참여 허용</Label>
                  <Switch checked={allowMultiple} onCheckedChange={setAllowMultiple} />
                </div>
              </div>
            </div>

            {/* ── 섹션 2: 설문 시작 설정 ── */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <div className="h-6 w-6 rounded-md bg-emerald-50 flex items-center justify-center">
                  <PlayCircle className="h-3.5 w-3.5 text-emerald-600" />
                </div>
                <h4 className="font-semibold text-gray-900 text-sm">설문 시작 설정</h4>
              </div>
              <p className="text-xs text-gray-400 -mt-3">설문이 참여자에게 공개되는 시점</p>

              <div className="space-y-2">
                {/* 즉시 시작 */}
                <button
                  onClick={() => setStartType("immediate")}
                  className={`w-full text-left px-3 py-3 rounded-lg border-2 transition-all text-sm ${
                    startType === "immediate"
                      ? "border-emerald-400 bg-emerald-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                      startType === "immediate" ? "border-emerald-500" : "border-gray-300"
                    }`}>
                      {startType === "immediate" && <div className="h-2 w-2 rounded-full bg-emerald-500" />}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">즉시 시작</p>
                      <p className="text-xs text-gray-400 mt-0.5">게시 시 바로 참여 가능</p>
                    </div>
                  </div>
                </button>

                {/* 예약 시작 */}
                <button
                  onClick={() => setStartType("scheduled")}
                  className={`w-full text-left px-3 py-3 rounded-lg border-2 transition-all text-sm ${
                    startType === "scheduled"
                      ? "border-blue-400 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                      startType === "scheduled" ? "border-blue-500" : "border-gray-300"
                    }`}>
                      {startType === "scheduled" && <div className="h-2 w-2 rounded-full bg-blue-500" />}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">예약 시작</p>
                      <p className="text-xs text-gray-400 mt-0.5">지정 날짜에 자동 공개</p>
                    </div>
                  </div>
                </button>

                {startType === "scheduled" && (
                  <div className="space-y-1 pt-1">
                    <Label className="text-xs text-blue-700">시작 날짜·시간</Label>
                    <Input
                      type="datetime-local"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="text-sm h-8 border-blue-200 focus:ring-blue-400"
                    />
                  </div>
                )}
              </div>

              {/* 현재 상태 안내 */}
              <div className={`rounded-lg px-3 py-2 text-xs flex items-start gap-2 ${
                survey.status === "ACTIVE"
                  ? "bg-emerald-50 text-emerald-700"
                  : survey.status === "DRAFT"
                  ? "bg-gray-50 text-gray-500"
                  : "bg-amber-50 text-amber-700"
              }`}>
                {survey.status === "ACTIVE" ? (
                  <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                )}
                <span>
                  현재 상태:{" "}
                  <strong>
                    {survey.status === "ACTIVE" ? "진행 중" : survey.status === "DRAFT" ? "초안 (미공개)" : "마감됨"}
                  </strong>
                  {survey.status === "DRAFT" && " — 상단 액션 메뉴에서 '게시 시작'을 눌러 활성화하세요"}
                </span>
              </div>
            </div>

            {/* ── 섹션 3: 설문 종료 설정 ── */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <div className="h-6 w-6 rounded-md bg-red-50 flex items-center justify-center">
                  <StopCircle className="h-3.5 w-3.5 text-red-500" />
                </div>
                <h4 className="font-semibold text-gray-900 text-sm">설문 종료 설정</h4>
              </div>
              <p className="text-xs text-gray-400 -mt-3">설문이 자동 마감되는 조건</p>

              <div className="space-y-2">
                {/* 수동 종료 */}
                <button
                  onClick={() => setEndType("none")}
                  className={`w-full text-left px-3 py-3 rounded-lg border-2 transition-all text-sm ${
                    endType === "none"
                      ? "border-gray-400 bg-gray-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                      endType === "none" ? "border-gray-500" : "border-gray-300"
                    }`}>
                      {endType === "none" && <div className="h-2 w-2 rounded-full bg-gray-500" />}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 flex items-center gap-1">
                        수동 종료 <Infinity className="h-3 w-3 text-gray-400" />
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">관리자가 직접 마감 처리</p>
                    </div>
                  </div>
                </button>

                {/* 날짜 기준 종료 */}
                <button
                  onClick={() => setEndType("date")}
                  className={`w-full text-left px-3 py-3 rounded-lg border-2 transition-all text-sm ${
                    endType === "date"
                      ? "border-amber-400 bg-amber-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                      endType === "date" ? "border-amber-500" : "border-gray-300"
                    }`}>
                      {endType === "date" && <div className="h-2 w-2 rounded-full bg-amber-500" />}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-amber-500" /> 날짜 기준 자동 마감
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">지정 날짜에 자동 종료</p>
                    </div>
                  </div>
                </button>

                {endType === "date" && (
                  <div className="space-y-1 pt-1">
                    <Label className="text-xs text-amber-700">종료 날짜·시간</Label>
                    <Input
                      type="datetime-local"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="text-sm h-8 border-amber-200 focus:ring-amber-400"
                    />
                  </div>
                )}

                {/* 응답 수 기준 종료 */}
                <button
                  onClick={() => setEndType("count")}
                  className={`w-full text-left px-3 py-3 rounded-lg border-2 transition-all text-sm ${
                    endType === "count"
                      ? "border-indigo-400 bg-indigo-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                      endType === "count" ? "border-indigo-500" : "border-gray-300"
                    }`}>
                      {endType === "count" && <div className="h-2 w-2 rounded-full bg-indigo-500" />}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 flex items-center gap-1.5">
                        <Hash className="h-3.5 w-3.5 text-indigo-500" /> 응답 수 기준 자동 마감
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">목표 응답수 달성 시 자동 종료</p>
                    </div>
                  </div>
                </button>

                {endType === "count" && (
                  <div className="space-y-1 pt-1">
                    <Label className="text-xs text-indigo-700">목표 응답 수 (명)</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder="예: 100"
                        min={1}
                        value={endCount}
                        onChange={(e) => setEndCount(e.target.value)}
                        className="text-sm h-8 border-indigo-200 focus:ring-indigo-400"
                      />
                      <span className="text-xs text-gray-400 shrink-0">
                        현재 {survey._count.responses}명
                      </span>
                    </div>
                    {endCount && (
                      <p className="text-xs text-indigo-600">
                        {Math.max(0, parseInt(endCount) - survey._count.responses)}명 남음
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end mt-4">
            <Button
              onClick={handleSave}
              disabled={saving}
              className="gap-2 min-w-[130px]"
            >
              {saving ? (
                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : saved ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saving ? "저장 중..." : saved ? "저장 완료!" : "설정 저장"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
