import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import {
  ClipboardList, Calendar, Users, Globe, Lock,
  Star, LogIn, LayoutDashboard, Search
} from "lucide-react";

export default async function PublicSurveysPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const session = await auth();
  const { category, q } = await searchParams;

  const [surveys, categories] = await Promise.all([
    prisma.survey.findMany({
      where: {
        status: "ACTIVE",
        ...(category ? { categoryId: category } : {}),
        ...(q ? { title: { contains: q } } : {}),
      },
      include: {
        category: true,
        _count: { select: { responses: true, questions: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
      include: { _count: { select: { surveys: { where: { status: "ACTIVE" } } } } },
    }),
  ]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top nav */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-7 w-7 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Star className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-bold text-gray-900">SurveyPro</span>
          </Link>

          <div className="flex items-center gap-2">
            {session?.user ? (
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <LayoutDashboard className="h-4 w-4" />
                  내 대시보드
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="gap-1.5">
                    <LogIn className="h-4 w-4" />
                    로그인
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">회원가입</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Hero */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">설문 참여</h1>
          <p className="text-gray-500">
            로그인 없이 바로 참여하세요 · 총 {surveys.length}개의 설문이 진행 중입니다
          </p>
        </div>

        {/* Search */}
        <form method="get" className="max-w-xl mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              name="q"
              defaultValue={q}
              placeholder="설문 검색..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </form>

        {/* Category Filter */}
        <div className="flex gap-2 flex-wrap mb-6">
          <Link
            href="/surveys"
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              !category
                ? "bg-indigo-600 text-white"
                : "bg-white border border-gray-200 text-gray-700 hover:border-indigo-300"
            }`}
          >
            전체 <span className="opacity-80">({surveys.length})</span>
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/surveys?category=${cat.id}`}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                category === cat.id
                  ? "text-white"
                  : "bg-white border border-gray-200 text-gray-700 hover:border-indigo-300"
              }`}
              style={category === cat.id ? { backgroundColor: cat.color } : {}}
            >
              {cat.name}
              <span className="opacity-70">({cat._count.surveys})</span>
            </Link>
          ))}
        </div>

        {/* Survey Grid */}
        {surveys.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {surveys.map((survey) => (
              <Card
                key={survey.id}
                className="hover:shadow-md transition-all border border-gray-200 hover:border-indigo-200 bg-white"
              >
                <CardContent className="p-6">
                  {/* Category + Anonymous badge */}
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium text-white"
                      style={{ backgroundColor: survey.category.color }}
                    >
                      {survey.category.name}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      {survey.isAnonymous ? (
                        <><Globe className="h-3.5 w-3.5" />익명</>
                      ) : (
                        <><Lock className="h-3.5 w-3.5" />실명</>
                      )}
                    </span>
                  </div>

                  <h3 className="font-semibold text-gray-900 text-lg mb-2 line-clamp-2 leading-snug">
                    {survey.title}
                  </h3>
                  {survey.description && (
                    <p className="text-sm text-gray-500 mb-4 line-clamp-2 leading-relaxed">
                      {survey.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-xs text-gray-400 mb-5">
                    <span className="flex items-center gap-1">
                      <ClipboardList className="h-3.5 w-3.5" />
                      {survey._count.questions}개 문항
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {survey._count.responses}명 참여
                    </span>
                    {survey.endDate && (
                      <span className="flex items-center gap-1 text-amber-600">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(survey.endDate)} 마감
                      </span>
                    )}
                  </div>

                  <Link href={`/survey/${survey.id}`} className="block">
                    <Button className="w-full font-medium">
                      설문 참여하기 →
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-gray-400">
            <ClipboardList className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium">
              {q ? `"${q}" 검색 결과가 없습니다` : "진행 중인 설문이 없습니다"}
            </p>
            {q && (
              <Link href="/surveys" className="mt-3 inline-block text-sm text-indigo-600 hover:underline">
                전체 설문 보기
              </Link>
            )}
          </div>
        )}

        {/* Guest notice */}
        {!session?.user && (
          <div className="mt-10 bg-indigo-50 border border-indigo-200 rounded-2xl p-6 text-center">
            <p className="text-gray-700 font-medium mb-1">참여 내역을 저장하고 싶으신가요?</p>
            <p className="text-sm text-gray-500 mb-4">
              회원가입하면 내 참여 내역을 확인하고 관리할 수 있습니다.
            </p>
            <div className="flex gap-3 justify-center">
              <Link href="/register">
                <Button size="sm">회원가입</Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="sm">로그인</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
