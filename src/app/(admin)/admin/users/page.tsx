import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getRoleLabel, formatDate } from "@/lib/utils";
import { Users, ClipboardList, Shield } from "lucide-react";

const roleColor: Record<string, string> = {
  SUPERADMIN: "bg-rose-100 text-rose-700",
  ADMIN: "bg-violet-100 text-violet-700",
  USER: "bg-blue-100 text-blue-700",
};

export default async function UsersPage() {
  const users = await prisma.user.findMany({
    select: {
      id: true, name: true, email: true, role: true,
      isActive: true, createdAt: true,
      _count: { select: { responses: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const roleCounts = {
    total: users.length,
    SUPERADMIN: users.filter(u => u.role === "SUPERADMIN").length,
    ADMIN: users.filter(u => u.role === "ADMIN").length,
    USER: users.filter(u => u.role === "USER").length,
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">사용자 관리</h1>
        <p className="text-gray-500 mt-1">등록된 사용자 목록입니다</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "전��", value: roleCounts.total, icon: Users, color: "text-gray-600 bg-gray-50" },
          { label: "최상위 관리자", value: roleCounts.SUPERADMIN, icon: Shield, color: "text-rose-600 bg-rose-50" },
          { label: "관리자", value: roleCounts.ADMIN, icon: Shield, color: "text-violet-600 bg-violet-50" },
          { label: "일반 사용자", value: roleCounts.USER, icon: Users, color: "text-blue-600 bg-blue-50" },
        ].map((stat, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${stat.color} mb-2`}>
                <stat.icon className="h-4 w-4" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* User Table */}
      <Card className="border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">사용자</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">역할</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">참여 설문</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">가��일</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">상태</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback className="text-sm">
                          {user.name?.[0]?.toUpperCase() ?? user.email[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{user.name ?? "-"}</p>
                        <p className="text-xs text-gray-400">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${roleColor[user.role] ?? "bg-gray-100 text-gray-700"}`}>
                      {getRoleLabel(user.role)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="flex items-center gap-1.5 text-sm text-gray-600">
                      <ClipboardList className="h-3.5 w-3.5 text-gray-400" />
                      {user._count.responses}회
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                      user.isActive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                    }`}>
                      {user.isActive ? "활성" : "비활성"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
