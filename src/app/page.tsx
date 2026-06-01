import Link from "next/link";
import { ArrowRight, BarChart3, FileText, FolderOpen, Shield, Star, Users, Zap, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Star className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-xl text-gray-900">SurveyPro</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">로그인</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">무료 시작하기</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-6 border border-emerald-200">
            <CheckCircle2 className="h-4 w-4" />
            로그인 없이 설문 참여 가능
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 mb-6 leading-tight tracking-tight">
            더 스마트한<br />
            <span className="text-indigo-600">설문 플랫폼</span>
          </h1>
          <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
            분류 생성부터 설문 제작, 배포, 결과 분석까지. 직관적인 UI로 누구나 쉽게 전문적인 설문을 만들고 관리할 수 있습니다.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/surveys">
              <Button size="xl" className="w-full sm:w-auto gap-2">
                설문 바로 참여하기
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="xl" className="w-full sm:w-auto">
                관리자 로그인
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">모든 기능이 하나에</h2>
            <p className="text-gray-500 text-lg">설문 관리에 필요한 모든 도구를 제공합니다</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: FolderOpen,
                color: "bg-blue-50 text-blue-600",
                title: "스마트 분류 관리",
                desc: "설문을 카테고리별로 체계적으로 분류하고 색상과 아이콘으로 시각화하여 관리하세요.",
              },
              {
                icon: FileText,
                color: "bg-indigo-50 text-indigo-600",
                title: "강력한 설문 빌더",
                desc: "단답형, 객관식, 리커트 척도, 별점 등 다양한 문항 유형으로 완성도 높은 설문을 제작하세요.",
              },
              {
                icon: BarChart3,
                color: "bg-emerald-50 text-emerald-600",
                title: "실시간 결과 분석",
                desc: "응답 데이터를 차트와 그래프로 시각화하여 인사이트를 즉시 도출하세요.",
              },
              {
                icon: Shield,
                color: "bg-violet-50 text-violet-600",
                title: "3단계 권한 관리",
                desc: "사용자, 관리자, 최상위 관리자로 구분된 체계적인 권한 시스템으로 안전하게 운영하세요.",
              },
              {
                icon: Users,
                color: "bg-orange-50 text-orange-600",
                title: "참여자 관리",
                desc: "익명 응답, 중복 참여 제한, 비밀번호 보호 등 다양한 접근 제어 옵션을 설정하세요.",
              },
              {
                icon: Zap,
                color: "bg-yellow-50 text-yellow-600",
                title: "즉시 배포",
                desc: "링크 공유 한 번으로 누구나 어디서나 설문에 참여할 수 있습니다.",
              },
            ].map((feature, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${feature.color} mb-4`}>
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2 text-lg">{feature.title}</h3>
                <p className="text-gray-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role Sections */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">역할별 맞춤 화면</h2>
            <p className="text-gray-500 text-lg">각 역할에 최적화된 전용 인터페이스를 제공합니다</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                badge: "사용자",
                badgeColor: "bg-indigo-100 text-indigo-700",
                title: "쉽고 빠른 설문 참여",
                features: ["설문 목록 탐색", "모바일 최적화 참여 화면", "참여 내역 관리", "실시간 진행률 표시"],
                href: "/login",
                btnText: "사용자로 시작",
              },
              {
                badge: "관리자",
                badgeColor: "bg-violet-100 text-violet-700",
                title: "완벽한 설문 운영",
                features: ["설문 생성 및 편집", "분류 체계 관리", "결과 실시간 분석", "사용자 관리"],
                href: "/login",
                btnText: "관리자로 시작",
              },
              {
                badge: "최상위 관리자",
                badgeColor: "bg-rose-100 text-rose-700",
                title: "시스템 전체 통제",
                features: ["관리자 계정 관리", "전체 통계 대시보드", "시스템 현황 모니터링", "플랫폼 설정 관리"],
                href: "/login",
                btnText: "최상위 관리자로 시작",
              },
            ].map((role, i) => (
              <div key={i} className="border border-gray-200 rounded-2xl p-6 hover:border-indigo-300 hover:shadow-md transition-all">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-4 ${role.badgeColor}`}>
                  {role.badge}
                </span>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{role.title}</h3>
                <ul className="space-y-2 mb-6">
                  {role.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-gray-600">
                      <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href={role.href}>
                  <Button variant="outline" className="w-full">{role.btnText}</Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-indigo-600 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">지금 바로 시작하세요</h2>
          <p className="text-indigo-200 text-lg mb-8">무료로 시작하고 언제든지 업그레이드할 수 있습니다</p>
          <Link href="/register">
            <Button size="xl" variant="secondary" className="gap-2">
              무료로 시작하기 <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 bg-indigo-600 rounded flex items-center justify-center">
              <Star className="h-3 w-3 text-white" />
            </div>
            <span className="font-medium text-gray-700">SurveyPro</span>
          </div>
          <p>© 2026 SurveyPro. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
