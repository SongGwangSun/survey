"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Star, ChevronLeft, ChevronRight, CheckCircle2, Send } from "lucide-react";

interface Option { id: string; text: string; order: number; }
interface Question {
  id: string;
  text: string;
  description?: string | null;
  type: string;
  isRequired: boolean;
  options: Option[];
}
interface Survey {
  id: string;
  title: string;
  description?: string | null;
  category: { name: string; color: string };
  questions: Question[];
}

export default function SurveyTaker({ survey }: { survey: Survey }) {
  const router = useRouter();
  const [step, setStep] = useState(0); // 0 = intro, 1..n = questions, n+1 = done
  const [answers, setAnswers] = useState<Record<string, {
    optionId?: string;
    optionIds?: string[];
    textValue?: string;
    numValue?: number;
  }>>({});
  const [startTime] = useState(Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [ratingHover, setRatingHover] = useState<Record<string, number>>({});

  const totalSteps = survey.questions.length;
  const currentQuestion = step > 0 && step <= totalSteps ? survey.questions[step - 1] : null;
  const progress = step === 0 ? 0 : (step / totalSteps) * 100;

  const getCurrentAnswer = (q: Question) => answers[q.id] ?? {};

  const setAnswer = (questionId: string, value: Partial<typeof answers[string]>) => {
    setAnswers(prev => ({ ...prev, [questionId]: { ...prev[questionId], ...value } }));
  };

  const canProceed = () => {
    if (!currentQuestion) return true;
    if (!currentQuestion.isRequired) return true;
    const ans = answers[currentQuestion.id];
    if (!ans) return false;
    switch (currentQuestion.type) {
      case "SHORT_TEXT": case "LONG_TEXT": case "EMAIL": case "DATE":
        return !!ans.textValue?.trim();
      case "SINGLE_CHOICE":
        return !!ans.optionId;
      case "MULTIPLE_CHOICE":
        return (ans.optionIds?.length ?? 0) > 0;
      case "RATING": case "SCALE":
        return ans.numValue !== undefined;
      default:
        return true;
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const timeSpent = Math.round((Date.now() - startTime) / 1000);
    const payload = survey.questions.map(q => {
      const a = answers[q.id] ?? {};
      if (q.type === "MULTIPLE_CHOICE") {
        return (a.optionIds ?? []).map(optId => ({
          questionId: q.id,
          optionId: optId,
        }));
      }
      return [{
        questionId: q.id,
        optionId: a.optionId ?? null,
        textValue: a.textValue ?? null,
        numValue: a.numValue ?? null,
      }];
    }).flat();

    const res = await fetch(`/api/surveys/${survey.id}/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers: payload, timeSpent }),
    });

    if (res.ok) {
      setStep(totalSteps + 1);
    } else {
      const data = await res.json();
      alert(data.error === "Already responded" ? "이미 참여한 설문입니다." : "제출 중 오류가 발생했습니다.");
      setSubmitting(false);
    }
  };

  // Intro screen
  if (step === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-violet-50 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="h-2" style={{ backgroundColor: survey.category.color }} />
            <div className="p-10 text-center">
              <span
                className="inline-block px-4 py-1.5 rounded-full text-sm font-medium text-white mb-6"
                style={{ backgroundColor: survey.category.color }}
              >
                {survey.category.name}
              </span>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{survey.title}</h1>
              {survey.description && (
                <p className="text-gray-500 leading-relaxed mb-8 max-w-lg mx-auto">{survey.description}</p>
              )}
              <div className="flex items-center justify-center gap-8 text-sm text-gray-400 mb-10">
                <span className="flex items-center gap-1">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  {survey.questions.length}개 문항
                </span>
                <span className="flex items-center gap-1">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  약 {Math.ceil(survey.questions.length * 0.5)}분 소요
                </span>
              </div>
              <Button size="xl" onClick={() => setStep(1)} className="w-full max-w-xs">
                설문 시작하기
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Completion screen
  if (step > totalSteps) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md text-center">
          <div className="h-24 w-24 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="h-12 w-12 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-3">완료!</h1>
          <p className="text-gray-500 text-lg mb-8">
            소중한 의견을 주셔서 감사합니다.<br />
            응답이 성공적으로 제출되었습니���.
          </p>
          <div className="flex flex-col gap-3">
            <Button onClick={() => router.push("/surveys")} size="lg">다른 설문 보���</Button>
            <Button variant="outline" onClick={() => router.push("/dashboard")} size="lg">대시보드로 이��</Button>
          </div>
        </div>
      </div>
    );
  }

  // Question screen
  const q = currentQuestion!;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Progress Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">{survey.title}</span>
            <span className="text-sm text-gray-400">{step} / {totalSteps}</span>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>
      </div>

      {/* Question */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="mb-2">
              <span className="text-sm font-medium text-indigo-600">질문 {step}</span>
              {q.isRequired && <span className="text-red-500 ml-1">*</span>}
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">{q.text}</h2>
            {q.description && <p className="text-gray-500 text-sm mb-6">{q.description}</p>}

            <div className="mt-6">
              {/* Single Choice */}
              {q.type === "SINGLE_CHOICE" && (
                <div className="space-y-3">
                  {q.options.map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setAnswer(q.id, { optionId: opt.id })}
                      className={`w-full text-left px-5 py-4 rounded-xl border-2 transition-all duration-150 ${
                        answers[q.id]?.optionId === opt.id
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                          : "border-gray-200 hover:border-indigo-300 hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                          answers[q.id]?.optionId === opt.id ? "border-indigo-500" : "border-gray-300"
                        }`}>
                          {answers[q.id]?.optionId === opt.id && (
                            <div className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                          )}
                        </div>
                        <span className="font-medium">{opt.text}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Multiple Choice */}
              {q.type === "MULTIPLE_CHOICE" && (
                <div className="space-y-3">
                  {q.options.map(opt => {
                    const selected = answers[q.id]?.optionIds?.includes(opt.id) ?? false;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => {
                          const current = answers[q.id]?.optionIds ?? [];
                          const updated = selected
                            ? current.filter(id => id !== opt.id)
                            : [...current, opt.id];
                          setAnswer(q.id, { optionIds: updated });
                        }}
                        className={`w-full text-left px-5 py-4 rounded-xl border-2 transition-all duration-150 ${
                          selected
                            ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                            : "border-gray-200 hover:border-indigo-300 hover:bg-gray-50"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`h-5 w-5 rounded border-2 flex items-center justify-center ${
                            selected ? "border-indigo-500 bg-indigo-500" : "border-gray-300"
                          }`}>
                            {selected && (
                              <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                          <span className="font-medium">{opt.text}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Short Text */}
              {q.type === "SHORT_TEXT" && (
                <Input
                  placeholder="답변을 입력하세요"
                  value={answers[q.id]?.textValue ?? ""}
                  onChange={(e) => setAnswer(q.id, { textValue: e.target.value })}
                  className="text-base h-12"
                />
              )}

              {/* Long Text */}
              {q.type === "LONG_TEXT" && (
                <Textarea
                  placeholder="답변을 자���롭게 입력하세요"
                  value={answers[q.id]?.textValue ?? ""}
                  onChange={(e) => setAnswer(q.id, { textValue: e.target.value })}
                  className="min-h-[120px] text-base"
                />
              )}

              {/* Email */}
              {q.type === "EMAIL" && (
                <Input
                  type="email"
                  placeholder="이메일을 입력하세요"
                  value={answers[q.id]?.textValue ?? ""}
                  onChange={(e) => setAnswer(q.id, { textValue: e.target.value })}
                  className="text-base h-12"
                />
              )}

              {/* Date */}
              {q.type === "DATE" && (
                <Input
                  type="date"
                  value={answers[q.id]?.textValue ?? ""}
                  onChange={(e) => setAnswer(q.id, { textValue: e.target.value })}
                  className="text-base h-12"
                />
              )}

              {/* Rating (Stars) */}
              {q.type === "RATING" && (
                <div className="flex gap-2 justify-center py-4">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      onClick={() => setAnswer(q.id, { numValue: star })}
                      onMouseEnter={() => setRatingHover(p => ({ ...p, [q.id]: star }))}
                      onMouseLeave={() => setRatingHover(p => ({ ...p, [q.id]: 0 }))}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-12 w-12 ${
                          star <= (ratingHover[q.id] || answers[q.id]?.numValue || 0)
                            ? "text-amber-400 fill-amber-400"
                            : "text-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Scale (1-10) */}
              {q.type === "SCALE" && (
                <div>
                  <div className="flex gap-2 justify-center flex-wrap py-4">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                      <button
                        key={n}
                        onClick={() => setAnswer(q.id, { numValue: n })}
                        className={`h-12 w-12 rounded-xl font-bold text-base transition-all ${
                          answers[q.id]?.numValue === n
                            ? "bg-indigo-600 text-white shadow-lg scale-110"
                            : "bg-gray-100 text-gray-600 hover:bg-indigo-100 hover:text-indigo-700"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 px-2">
                    <span>매우 불만족</span>
                    <span>매우 만족</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-3 mt-6">
            <Button
              variant="outline"
              onClick={() => setStep(step - 1)}
              disabled={step === 1}
              className="gap-1"
            >
              <ChevronLeft className="h-4 w-4" /> 이전
            </Button>

            <div className="flex-1 flex justify-end">
              {step === totalSteps ? (
                <Button
                  onClick={handleSubmit}
                  disabled={!canProceed() || submitting}
                  size="lg"
                  className="gap-2"
                >
                  {submitting ? (
                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : <Send className="h-4 w-4" />}
                  {submitting ? "제출 중..." : "제출하기"}
                </Button>
              ) : (
                <Button
                  onClick={() => setStep(step + 1)}
                  disabled={!canProceed()}
                  className="gap-1"
                  size="lg"
                >
                  다음 <ChevronRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
