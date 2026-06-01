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
  Save, Eye, Plus, X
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
    initialSurvey?.questions ?? []
  );
  const [expandedQ, setExpandedQ] = useState<string | null>(null);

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

    if (initialSurvey) {
      await fetch(`/api/surveys/${initialSurvey.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, categoryId, isAnonymous, allowMultiple, status }),
      });
    } else {
      const surveyRes = await fetch("/api/surveys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, categoryId, isAnonymous, allowMultiple }),
      });
      const survey = await surveyRes.json();

      for (const q of questions) {
        await fetch(`/api/surveys/${survey.id}/questions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: q.text,
            description: q.description,
            type: q.type,
            isRequired: q.isRequired,
            options: q.options,
          }),
        });
      }
    }

    router.push("/admin/surveys");
    router.refresh();
  };

  const needsOptions = (type: string) =>
    type === "SINGLE_CHOICE" || type === "MULTIPLE_CHOICE";

  return (
    <div className="space-y-6">
      {/* Survey Info */}
      <Card className="border border-gray-200 shadow-sm">
        <CardHeader>
          <CardTitle>기본 정보</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label>설문 제목 *</Label>
            <Input
              placeholder="설문 제목을 입력하세요"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-base"
            />
          </div>

          <div className="space-y-2">
            <Label>설명</Label>
            <Textarea
              placeholder="설문에 대한 설명을 입력하세요 (선택사항)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[80px]"
            />
          </div>

          <div className="space-y-2">
            <Label>분류 *</Label>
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
          <h2 className="text-lg font-semibold text-gray-900">
            문항 구성
            <span className="ml-2 text-sm text-gray-400 font-normal">{questions.length}개</span>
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

      {/* Actions */}
      <div className="flex gap-3 justify-end pt-2 pb-6">
        <Button variant="outline" onClick={() => router.back()}>취소</Button>
        <Button variant="secondary" onClick={() => handleSave("DRAFT")} disabled={saving} className="gap-2">
          <Save className="h-4 w-4" />
          임시 저장
        </Button>
        <Button onClick={() => handleSave("ACTIVE")} disabled={saving} className="gap-2">
          {saving ? (
            <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : <Eye className="h-4 w-4" />}
          게시하기
        </Button>
      </div>
    </div>
  );
}
