"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getQuestionTypeLabel } from "@/lib/utils";
import {
  PlusCircle, Trash2, GripVertical, ChevronDown, ChevronUp,
  Save, Eye, Plus, X, PlayCircle, StopCircle, Lock, Hash,
  Calendar, Clock, Infinity
} from "lucide-react";

interface Category { id: string; name: string; color: string; }
interface QuestionOption { text: string; }
interface Question {
  id: string;
  text: string;
  description: string;
  type: string;
  isRequired: boolean;
  options: QuestionOption[];
}

const QUESTION_TYPES = [
  { value: "SHORT_TEXT", label: "단답형" },
  { value: "LONG_TEXT", label: "장문형" },
  { value: "SINGLE_CHOICE", label: "단일 선택" },
  { value: "MULTIPLE_CHOICE", label: "복수 선택" },
  { value: "RATING", label: "별점 (1-5)" },
  { value: "SCALE", label: "척도 (1-10)" },
  { value: "DATE", label: "날짜" },
  { value: "EMAIL", label: "이메일" },
];

// datetime-local 형식으로 변환
function toLocalDatetime(d: Date | string | null | undefined): string {
  if (!d) return "";
  const date = new Date(d);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function SurveyBuilder({
  categories,
  initialSurvey,
}: {
  categories: Category[];
  initialSurvey?: {
    id: string;
    title: string;
    description: string | null;
    categoryId: string;
    isAnonymous: boolean;
    allowMultiple: boolean;
    passcode?: string | null;
    startDate?: Date | string | null;
    endDate?: Date | string | null;
    targetCount?: number | null;
    questions: (Question & { order: number })[];
  };
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState(initialSurvey?.title ?? "");
  const [description, setDescription] = useState(initialSurvey?.description ?? "");
  const [categoryId, setCategoryId] = useState(initialSurvey?.categoryId ?? "");
  const [isAnonymous, setIsAnonymous] = useState(initialSurvey?.isAnonymous ?? true);
  const [allowMultiple, setAllowMultiple] = useState(initialSurvey?.allowMultiple ?? false);
  const [questions, setQuestions] = useState<Question[]>(
    initialSurvey?.questions
      ? [...initialSurvey.questions].sort((a, b) => a.order - b.order)
      : []
  );
  const [expandedQ, setExpandedQ] = useState<string | null>(null);

  // 게시 설정 — 편집 시 기존 값으로 초기화
  const [usePasscode, setUsePasscode] = useState(!!initialSurvey?.passcode);
  const [passcode, setPasscode] = useState(initialSurvey?.passcode ?? "");
  const [startType, setStartType] = useState<"immediate" | "scheduled">(
    initialSurvey?.startDate ? "scheduled" : "immediate"
  );
  const [startDate, setStartDate] = useState(toLocalDatetime(initialSurvey?.startDate));
  const [endType, setEndType] = useState<"none" | "date" | "count">(
    initialSurvey?.endDate ? "date" : initialSurvey?.targetCount ? "count" : "none"
  );
  const [endDate, setEndDate] = useState(toLocalDatetime(initialSurvey?.endDate));
  const [endCount, setEndCount] = useState(initialSurvey?.targetCount?.toString() ?? "");

  const addQuestion = () => {
    const newQ: Question = {
      id: `q-${Date.now()}`,
      text: "",
      description: "",
      type: "SINGLE_CHOICE",
      isRequired: true,
      options: [{ text: "옵션 1" }, { text: "옵션 2" }],
    };
    setQuestions([...questions, newQ]);
    setExpandedQ(newQ.id);
  };

  const updateQuestion = (id: string, updates: Partial<Question>) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, ...updates } : q));
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const addOption = (qId: string) => {
    updateQuestion(qId, {
      options: [
        ...(questions.find(q => q.id === qId)?.options ?? []),
        { text: `옵션 ${(questions.find(q => q.id === qId)?.options.length ?? 0) + 1}` },
      ],
    });
  };

  const updateOption = (qId: string, idx: number, text: string) => {
    const q = questions.find(q => q.id === qId);
    if (!q) return;
    const newOpts = q.options.map((o, i) => i === idx ? { text } : o);
    updateQuestion(qId, { options: newOpts });
  };

  const removeOption = (qId: string, idx: number) => {
    const q = questions.find(q => q.id === qId);
    if (!q || q.options.length <= 2) return;
    updateQuestion(qId, { options: q.options.filter((_, i) => i !== idx) });
  };

  const handleSave = async (status = "DRAFT") => {
    if (!title.trim() || !categoryId) {
      alert("제목과 분류를 입력해주세요.");
      return;
    }
    setSaving(true);

    const publishSettings = {
      passcode: usePasscode && passcode.trim() ? passcode.trim() : null,
      startDate: startType === "scheduled" && startDate ? startDate : null,
      endDate: endType === "date" && endDate ? endDate : null,
      targetCount: endType === "count" && endCount ? parseInt(endCount) : null,
    };

    const baseBody = {
      title, description, categoryId, isAnonymous, allowMultiple, status, ...publishSettings,
    };

    if (initialSurvey) {
      // ── 편��� 모드: 기본 정보 업데이트 ──────────────────────────────
      await fetch(`/api/surveys/${initialSurvey.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(baseBody),
      });

      // 원본 문항 ID 집합
      const originalIds = new Set(initialSurvey.questions.map(q => q.id));
      // 현재 유지 중인 DB 문항 ID (temp ID가 아닌 것)
      const remainingIds = new Set(
        questions.filter(q => !q.id.startsWith("q-")).map(q => q.id)
      );

      // 삭제된 문항 처리 (원본에 있었지만 현재 없는 것)
      const deletePromises = [...originalIds]
        .filter(id => !remainingIds.has(id))
        .map(id =>
          fetch(`/api/questions/${id}`, { method: "DELETE" })
        );
      await Promise.all(deletePromises);

      // 문항 순서대로 업데이트 or 생성
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        const qBody = {
          text: q.text,
          description: q.description,
          type: q.type,
          isRequired: q.isRequired,
          options: q.options,
          order: i + 1,
        };

        if (q.id.startsWith("q-")) {
          // 새로 추가된 문항 → POST 생성
          await fetch(`/api/surveys/${initialSurvey.id}/questions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(qBody),
          });
        } else {
          // 기존 문항 → PATCH 수정
          await fetch(`/api/questions/${q.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(qBody),
          });
        }
      }

    } else {
      // ── 새 설문 생성 ──────────────────────────────────────────────
      const surveyRes = await fetch("/api/surveys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(baseBody),
      });
      const survey = await surveyRes.json();

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        await fetch(`/api/surveys/${survey.id}/questions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: q.text,
            description: q.description,
            type: q.type,
            isRequired: q.isRequired,
            options: q.options,
            order: i + 1,
          }),
        });
      }
    }

    setSaving(false);
    // 서버 캐시를 무효화한 뒤 목록으로 이동
    router.refresh();
    router.push("/admin/surveys");
  };

  const needsOptions = (type: string) =>
    type === "SINGLE_CHOICE" || type === "MULTIPLE_CHOICE";

  return (
    <div className="space-y-6">
      {/* Survey Info */}
      <Card className="border-2 border-indigo-100 shadow-sm bg-indigo-50/30">
        <CardHeader className="pb-3">
          <CardTitle className="text-indigo-900 flex items-center gap-2">
            <span className="h-6 w-6 rounded-full bg-indigo-600 text-white text-xs flex items-center justify-center font-bold">1</span>
            설문 제목 및 내용 작성
          </CardTitle>
          <p className="text-sm text-indigo-700/70">참여자에게 표시될 설문 제목과 안내 내용을 작성하세요</p>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label className="text-base font-semibold text-gray-900">설문 제목 <span className="text-red-500">*</span></Label>
            <Input
              placeholder="설문 제목을 입력하세요"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-base"
            />
          </div>

          <div className="space-y-2">
            <Label className="font-semibold text-gray-900">설문 안내문 / 설명</Label>
            <Textarea
              placeholder="참여자에게 보여줄 설문 안내 내용을 입력하세요 (목적, 소요 시간, 주의사항 등)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[100px] text-base"
            />
            <p className="text-xs text-gray-400">참여자가 설문 시작 전 안내 화면에서 확인하게 됩니다</p>
          </div>

          <div className="space-y-2">
            <Label className="font-semibold text-gray-900">분류 <span className="text-red-500">*</span></Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger>
                <SelectValue placeholder="분류를 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat.id} value={cat.id}>
                    <span className="flex items-center gap-2">
                      <span
                        className="inline-block h-3 w-3 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      {cat.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-8">
            <div className="flex items-center gap-3">
              <Switch checked={isAnonymous} onCheckedChange={setIsAnonymous} />
              <div>
                <Label className="cursor-pointer">익명 응답</Label>
                <p className="text-xs text-gray-400">응답자 정보를 저장하지 않습니다</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={allowMultiple} onCheckedChange={setAllowMultiple} />
              <div>
                <Label className="cursor-pointer">중복 참여 허용</Label>
                <p className="text-xs text-gray-400">한 사람이 여러 번 참��� 가능</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Questions */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <span className="h-6 w-6 rounded-full bg-indigo-600 text-white text-xs flex items-center justify-center font-bold">2</span>
            문항 구성
            <span className="text-sm text-gray-400 font-normal">{questions.length}개</span>
          </h2>
        </div>

        <div className="space-y-3">
          {questions.map((q, idx) => (
            <Card key={q.id} className="border border-gray-200 shadow-sm">
              <div
                className="flex items-center gap-3 px-5 py-4 cursor-pointer"
                onClick={() => setExpandedQ(expandedQ === q.id ? null : q.id)}
              >
                <GripVertical className="h-4 w-4 text-gray-300 shrink-0" />
                <span className="text-sm font-bold text-gray-400 shrink-0">Q{idx + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">
                    {q.text || <span className="text-gray-400">문항을 입력하세요</span>}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant="secondary" className="text-xs">
                      {getQuestionTypeLabel(q.type)}
                    </Badge>
                    {q.isRequired && <Badge variant="default" className="text-xs">필수</Badge>}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); removeQuestion(q.id); }}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  {expandedQ === q.id ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
                </div>
              </div>

              {expandedQ === q.id && (
                <CardContent className="border-t border-gray-100 pt-5 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2 col-span-2">
                      <Label>문항 텍스트 *</Label>
                      <Input
                        placeholder="질문을 입력하세요"
                        value={q.text}
                        onChange={(e) => updateQuestion(q.id, { text: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label>설명 (선택)</Label>
                      <Input
                        placeholder="문항에 대한 추가 설명"
                        value={q.description}
                        onChange={(e) => updateQuestion(q.id, { description: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>문항 유형</Label>
                      <Select
                        value={q.type}
                        onValueChange={(v) => updateQuestion(q.id, {
                          type: v,
                          options: needsOptions(v) && q.options.length === 0
                            ? [{ text: "옵션 1" }, { text: "옵션 2" }]
                            : q.options,
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {QUESTION_TYPES.map(t => (
                            <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-end gap-3 pb-1">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={q.isRequired}
                          onCheckedChange={(v) => updateQuestion(q.id, { isRequired: v })}
                        />
                        <Label>필수 답변</Label>
                      </div>
                    </div>
                  </div>

                  {needsOptions(q.type) && (
                    <div className="space-y-2">
                      <Label>선택지</Label>
                      {q.options.map((opt, i) => (
                        <div key={i} className="flex gap-2">
                          <Input
                            value={opt.text}
                            onChange={(e) => updateOption(q.id, i, e.target.value)}
                            placeholder={`선택지 ${i + 1}`}
                          />
                          {q.options.length > 2 && (
                            <button
                              onClick={() => removeOption(q.id, i)}
                              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addOption(q.id)}
                        className="gap-1 mt-2"
                      >
                        <Plus className="h-3.5 w-3.5" /> 선택지 추가
                      </Button>
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          ))}

          <button
            onClick={addQuestion}
            className="w-full border-2 border-dashed border-gray-300 rounded-xl py-5 text-gray-400 hover:border-indigo-400 hover:text-indigo-500 transition-colors flex items-center justify-center gap-2"
          >
            <PlusCircle className="h-5 w-5" />
            문항 추가
          </button>
        </div>
      </div>

      {/* ── Step 3: 게시 설정 ── */}
      <Card className="border-2 border-rose-100 shadow-sm bg-rose-50/20">
        <div className="px-6 py-4 border-b border-rose-100">
          <h2 className="text-base font-semibold text-rose-900 flex items-center gap-2">
            <span className="h-6 w-6 rounded-full bg-rose-600 text-white text-xs flex items-center justify-center font-bold">3</span>
            게시 설정
          </h2>
          <p className="text-sm text-rose-700/70 mt-0.5">게시 전·시작·종료 조건을 설정하세요</p>
        </div>

        <CardContent className="pt-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

            {/* 게시 전 설정 */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-slate-100 flex items-center justify-center">
                  <Lock className="h-4 w-4 text-slate-600" />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm">게시 전 설정</h3>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm">비밀번호 보호</Label>
                  <Switch checked={usePasscode} onCheckedChange={(v) => { setUsePasscode(v); if (!v) setPasscode(""); }} />
                </div>
                {usePasscode && (
                  <Input
                    placeholder="접근 비밀번호"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    className="h-9"
                  />
                )}
                <div className="flex items-center justify-between">
                  <Label className="text-sm">익명 응답</Label>
                  <Switch checked={isAnonymous} onCheckedChange={setIsAnonymous} />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-sm">중복 참여 허용</Label>
                  <Switch checked={allowMultiple} onCheckedChange={setAllowMultiple} />
                </div>
              </div>
            </div>

            {/* 시작 설정 */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-emerald-50 flex items-center justify-center">
                  <PlayCircle className="h-4 w-4 text-emerald-600" />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm">설문 시작</h3>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setStartType("immediate")}
                  className={`w-full text-left px-3 py-3 rounded-lg border-2 transition-all text-sm ${
                    startType === "immediate" ? "border-emerald-400 bg-emerald-50" : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${startType === "immediate" ? "border-emerald-500" : "border-gray-300"}`}>
                      {startType === "immediate" && <div className="h-2 w-2 rounded-full bg-emerald-500" />}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">즉시 시작</p>
                      <p className="text-xs text-gray-400">게시 즉시 참여 가능</p>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setStartType("scheduled")}
                  className={`w-full text-left px-3 py-3 rounded-lg border-2 transition-all text-sm ${
                    startType === "scheduled" ? "border-blue-400 bg-blue-50" : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${startType === "scheduled" ? "border-blue-500" : "border-gray-300"}`}>
                      {startType === "scheduled" && <div className="h-2 w-2 rounded-full bg-blue-500" />}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-blue-500" /> 예약 시작
                      </p>
                      <p className="text-xs text-gray-400">지정 날짜에 자동 공개</p>
                    </div>
                  </div>
                </button>

                {startType === "scheduled" && (
                  <div className="space-y-1">
                    <Label className="text-xs text-blue-700">시작 날짜·시간</Label>
                    <Input
                      type="datetime-local"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="text-sm h-9 border-blue-200"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* 종료 설정 */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-red-50 flex items-center justify-center">
                  <StopCircle className="h-4 w-4 text-red-500" />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm">설문 종료</h3>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setEndType("none")}
                  className={`w-full text-left px-3 py-3 rounded-lg border-2 transition-all text-sm ${
                    endType === "none" ? "border-gray-400 bg-gray-50" : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${endType === "none" ? "border-gray-500" : "border-gray-300"}`}>
                      {endType === "none" && <div className="h-2 w-2 rounded-full bg-gray-500" />}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 flex items-center gap-1">
                        수동 종료 <Infinity className="h-3 w-3 text-gray-400" />
                      </p>
                      <p className="text-xs text-gray-400">관리자가 직접 마감</p>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setEndType("date")}
                  className={`w-full text-left px-3 py-3 rounded-lg border-2 transition-all text-sm ${
                    endType === "date" ? "border-amber-400 bg-amber-50" : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${endType === "date" ? "border-amber-500" : "border-gray-300"}`}>
                      {endType === "date" && <div className="h-2 w-2 rounded-full bg-amber-500" />}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-amber-500" /> 날짜 기준 마감
                      </p>
                      <p className="text-xs text-gray-400">지정 날짜 자동 종료</p>
                    </div>
                  </div>
                </button>

                {endType === "date" && (
                  <div className="space-y-1">
                    <Label className="text-xs text-amber-700">종료 날짜·시간</Label>
                    <Input
                      type="datetime-local"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="text-sm h-9 border-amber-200"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setEndType("count")}
                  className={`w-full text-left px-3 py-3 rounded-lg border-2 transition-all text-sm ${
                    endType === "count" ? "border-indigo-400 bg-indigo-50" : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${endType === "count" ? "border-indigo-500" : "border-gray-300"}`}>
                      {endType === "count" && <div className="h-2 w-2 rounded-full bg-indigo-500" />}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 flex items-center gap-1.5">
                        <Hash className="h-3.5 w-3.5 text-indigo-500" /> 응답수 기준 마감
                      </p>
                      <p className="text-xs text-gray-400">목표 달성 시 자동 종료</p>
                    </div>
                  </div>
                </button>

                {endType === "count" && (
                  <div className="space-y-1">
                    <Label className="text-xs text-indigo-700">목표 응답 수 (명)</Label>
                    <Input
                      type="number"
                      placeholder="예: 100"
                      min={1}
                      value={endCount}
                      onChange={(e) => setEndCount(e.target.value)}
                      className="text-sm h-9 border-indigo-200"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="sticky bottom-0 bg-white border-t border-gray-200 px-4 py-4 -mx-0 flex gap-3 justify-between items-center rounded-b-xl shadow-sm">
        <Button variant="outline" onClick={() => router.back()} disabled={saving}>취소</Button>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={() => handleSave("DRAFT")}
            disabled={saving}
            className="gap-2"
          >
            {saving ? (
              <div className="h-4 w-4 border-2 border-gray-400/30 border-t-gray-600 rounded-full animate-spin" />
            ) : <Save className="h-4 w-4" />}
            {saving ? "저장 중..." : "임시 저장"}
          </Button>
          <Button
            onClick={() => handleSave("ACTIVE")}
            disabled={saving}
            className="gap-2 min-w-[100px]"
          >
            {saving ? (
              <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : <Eye className="h-4 w-4" />}
            {saving ? "저장 중..." : initialSurvey ? "수정 저장" : "게시하기"}
          </Button>
        </div>
      </div>
    </div>
  );
}
