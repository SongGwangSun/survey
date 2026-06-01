"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getStatusColor, getStatusLabel, getQuestionTypeLabel, formatDateTime } from "@/lib/utils";
import { Users, FileText, Star, BarChart3 } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from "recharts";

const CHART_COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#f97316", "#10b981", "#06b6d4"];

interface SurveyData {
  id: string;
  title: string;
  description: string | null;
  status: string;
  category: { name: string; color: string };
  questions: Array<{
    id: string;
    text: string;
    type: string;
    options: Array<{ id: string; text: string }>;
    answers: Array<{
      id: string;
      optionId: string | null;
      textValue: string | null;
      numValue: number | null;
      option: { text: string } | null;
    }>;
  }>;
  responses: Array<{
    id: string;
    completedAt: Date;
    createdAt: Date;
    timeSpent: number | null;
    user: { name: string | null; email: string | null } | null;
  }>;
  _count: { responses: number };
}

export default function ResultsDetail({ survey }: { survey: SurveyData }) {
  const totalResponses = survey._count.responses;

  const getChartData = (question: SurveyData["questions"][0]) => {
    if (question.type === "SINGLE_CHOICE" || question.type === "MULTIPLE_CHOICE") {
      return question.options.map(opt => ({
        name: opt.text,
        count: question.answers.filter(a => a.optionId === opt.id).length,
      }));
    }
    if (question.type === "RATING" || question.type === "SCALE") {
      const max = question.type === "RATING" ? 5 : 10;
      return Array.from({ length: max }, (_, i) => ({
        name: String(i + 1),
        count: question.answers.filter(a => a.numValue === i + 1).length,
      }));
    }
    return [];
  };

  const getAvgRating = (question: SurveyData["questions"][0]) => {
    const nums = question.answers.filter(a => a.numValue !== null).map(a => a.numValue!);
    if (nums.length === 0) return 0;
    return (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1);
  };

  const getTextAnswers = (question: SurveyData["questions"][0]) => {
    return question.answers
      .filter(a => a.textValue)
      .map(a => a.textValue!)
      .slice(0, 10);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm text-gray-500">{survey.category.name}</span>
            <Badge className={getStatusColor(survey.status)}>{getStatusLabel(survey.status)}</Badge>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{survey.title}</h1>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Users, label: "총 응답자", value: totalResponses, color: "text-indigo-600 bg-indigo-50" },
          { icon: FileText, label: "문항 수", value: survey.questions.length, color: "text-blue-600 bg-blue-50" },
          { icon: BarChart3, label: "완료율", value: "100%", color: "text-emerald-600 bg-emerald-50" },
          {
            icon: Star,
            label: "평균 소요시간",
            value: survey.responses[0]?.timeSpent
              ? `${Math.round(survey.responses.reduce((a, b) => a + (b.timeSpent ?? 0), 0) / survey.responses.length / 60)}분`
              : "-",
            color: "text-amber-600 bg-amber-50",
          },
        ].map((stat, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="p-5">
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${stat.color} mb-3`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Questions Analysis */}
      <div className="space-y-6">
        <h2 className="text-lg font-semibold text-gray-900">문항별 분석</h2>

        {survey.questions.map((q, idx) => {
          const chartData = getChartData(q);
          const answerCount = q.answers.length;

          return (
            <Card key={q.id} className="border border-gray-200 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-gray-400">Q{idx + 1}</span>
                      <Badge variant="secondary" className="text-xs">{getQuestionTypeLabel(q.type)}</Badge>
                    </div>
                    <CardTitle className="text-base font-semibold">{q.text}</CardTitle>
                  </div>
                  <span className="text-sm text-gray-400 shrink-0">{answerCount}개 응답</span>
                </div>
              </CardHeader>
              <CardContent>
                {/* Choice Questions */}
                {(q.type === "SINGLE_CHOICE" || q.type === "MULTIPLE_CHOICE") && chartData.length > 0 && (
                  <div className="space-y-4">
                    <div className="space-y-3">
                      {chartData.map((item, i) => {
                        const pct = answerCount > 0 ? Math.round((item.count / answerCount) * 100) : 0;
                        return (
                          <div key={i}>
                            <div className="flex justify-between text-sm mb-1.5">
                              <span className="text-gray-700 font-medium">{item.name}</span>
                              <span className="text-gray-500">{item.count}명 ({pct}%)</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${pct}%`,
                                  backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {chartData.length > 0 && answerCount > 2 && (
                      <div className="mt-4 h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                            <YAxis tick={{ fontSize: 11 }} />
                            <Tooltip />
                            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                              {chartData.map((_, i) => (
                                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>
                )}

                {/* Rating */}
                {q.type === "RATING" && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <span className="text-4xl font-bold text-amber-500">{getAvgRating(q)}</span>
                      <div>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map(s => (
                            <Star
                              key={s}
                              className={`h-6 w-6 ${
                                s <= Math.round(Number(getAvgRating(q)))
                                  ? "text-amber-400 fill-amber-400"
                                  : "text-gray-200"
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-sm text-gray-400 mt-0.5">{answerCount}개 응답 기준</p>
                      </div>
                    </div>
                    <div className="h-40">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {/* Scale */}
                {q.type === "SCALE" && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-indigo-600">{getAvgRating(q)}</span>
                      <span className="text-gray-400 text-sm">/ 10 평균</span>
                    </div>
                    <div className="h-40">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {/* Text Answers */}
                {(q.type === "SHORT_TEXT" || q.type === "LONG_TEXT" || q.type === "EMAIL") && (
                  <div className="space-y-2">
                    {getTextAnswers(q).map((text, i) => (
                      <div key={i} className="bg-gray-50 rounded-lg px-4 py-3 text-sm text-gray-700">
                        "{text}"
                      </div>
                    ))}
                    {answerCount === 0 && (
                      <p className="text-gray-400 text-sm">응답이 없습니다</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Responses */}
      {survey.responses.length > 0 && (
        <Card className="border border-gray-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">최근 응답자</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-100">
              {survey.responses.slice(0, 10).map((r) => (
                <div key={r.id} className="px-6 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-medium text-indigo-700">
                      {r.user?.name?.[0] ?? "익"}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{r.user?.name ?? "익명"}</p>
                      <p className="text-xs text-gray-400">{r.user?.email ?? ""}</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400">{formatDateTime(r.createdAt)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
