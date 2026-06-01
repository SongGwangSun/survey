"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, FileText, FolderOpen, BarChart3, Users,
  Settings, ChevronRight, Star, History, Search,
  Shield, Database, Activity, Globe, Tag
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface SidebarProps {
  role: "user" | "admin" | "superadmin";
}

const userNavItems: NavItem[] = [
  { href: "/dashboard", label: "대시보드", icon: LayoutDashboard },
  { href: "/surveys", label: "설문 목록", icon: Search },
  { href: "/history", label: "참여 내역", icon: History },
];

const adminNavItems: NavItem[] = [
  { href: "/admin/dashboard", label: "대시보드", icon: LayoutDashboard },
  { href: "/admin/surveys", label: "설문 관리", icon: FileText },
  { href: "/admin/categories", label: "분류 관리", icon: FolderOpen },
  { href: "/admin/results", label: "결과 분석", icon: BarChart3 },
  { href: "/admin/users", label: "사용자 관리", icon: Users },
];

const superadminNavItems: NavItem[] = [
  { href: "/superadmin/dashboard", label: "시스템 현황", icon: Activity },
  { href: "/superadmin/settings", label: "제목·시스템 설정", icon: Settings },
  { href: "/superadmin/admins", label: "관리자 생성·관리", icon: Shield },
  { href: "/superadmin/analytics", label: "전체 통계", icon: BarChart3 },
  { href: "/superadmin/settings", label: "시스템 설정", icon: Settings },
];

const roleConfig = {
  user: {
    navItems: userNavItems,
    title: "Survey",
    subtitle: "사용자",
    color: "from-indigo-600 to-indigo-700",
    accent: "indigo",
  },
  admin: {
    navItems: adminNavItems,
    title: "Survey",
    subtitle: "관리자",
    color: "from-violet-600 to-violet-700",
    accent: "violet",
  },
  superadmin: {
    navItems: superadminNavItems,
    title: "Survey",
    subtitle: "최상위 관리자",
    color: "from-rose-600 to-rose-700",
    accent: "rose",
  },
};

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const config = roleConfig[role];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-gray-900 text-white flex flex-col z-40">
      {/* Logo */}
      <div className={`bg-gradient-to-r ${config.color} px-6 py-5`}>
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-white/20 flex items-center justify-center">
            <Star className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="font-bold text-lg text-white leading-none">{config.title}</p>
            <p className="text-xs text-white/70 mt-0.5">{config.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {config.navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-white/10 text-white"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon className={cn("h-5 w-5 shrink-0", isActive ? "text-white" : "text-gray-400")} />
              <span>{item.label}</span>
              {item.badge && (
                <span className="ml-auto text-xs bg-indigo-500 text-white px-1.5 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
              {isActive && <ChevronRight className="ml-auto h-4 w-4 text-white/50" />}
            </Link>
          );
        })}
      </nav>

      {/* Role switcher hint */}
      <div className="px-3 pb-4 border-t border-white/10 pt-4">
        <div className="text-xs text-gray-500 px-3 mb-2">빠른 이동</div>
        {role !== "user" && (
          <Link href="/dashboard" className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-gray-400 hover:bg-white/5 hover:text-white transition-colors">
            <Globe className="h-4 w-4" />
            <span>사용자 화면</span>
          </Link>
        )}
        {role !== "admin" && (
          <Link href="/admin/dashboard" className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-gray-400 hover:bg-white/5 hover:text-white transition-colors">
            <Tag className="h-4 w-4" />
            <span>관리자 화면</span>
          </Link>
        )}
        {role !== "superadmin" && (
          <Link href="/superadmin/dashboard" className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-gray-400 hover:bg-white/5 hover:text-white transition-colors">
            <Database className="h-4 w-4" />
            <span>최상위 관리자</span>
          </Link>
        )}
      </div>
    </aside>
  );
}
