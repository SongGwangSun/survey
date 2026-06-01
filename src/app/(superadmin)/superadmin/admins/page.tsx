import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDate, getRoleLabel } from "@/lib/utils";
import AdminManager from "./admin-manager";
import { Shield, Users, FileText } from "lucide-react";

export default async function AdminsPage() {
  const admins = await prisma.user.findMany({
    where: { role: { in: ["ADMIN", "SUPERADMIN"] } },
    select: {
      id: true, name: true, email: true, role: true,
      isActive: true, createdAt: true,
      _count: { select: { createdSurveys: true } },
    },
    orderBy: { role: "asc" },
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">관리자 관리</h1>
          <p className="text-gray-500 mt-1">관리자 계정을 관리합니다</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { icon: Shield, label: "최상위 관리자", value: admins.filter(a => a.role === "SUPERADMIN").length, color: "text-rose-600 bg-rose-50" },
          { icon: Users, label: "관리자", value: admins.filter(a => a.role === "ADMIN").length, color: "text-violet-600 bg-violet-50" },
          { icon: FileText, label: "총 생성 설문", value: admins.reduce((a, b) => a + b._count.createdSurveys, 0), color: "text-indigo-600 bg-indigo-50" },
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

      {/* Admin Table */}
      <Card className="border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">관리자</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">역할</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">생성 설문</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">가입일</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">상태</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {admins.map((admin) => (
                <tr key={admin.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback className={admin.role === "SUPERADMIN" ? "bg-rose-100 text-rose-700" : "bg-violet-100 text-violet-700"}>
                          {admin.name?.[0]?.toUpperCase() ?? "A"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{admin.name}</p>
                        <p className="text-xs text-gray-400">{admin.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                      admin.role === "SUPERADMIN" ? "bg-rose-100 text-rose-700" : "bg-violet-100 text-violet-700"
                    }`}>
                      {getRoleLabel(admin.role)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{admin._count.createdSurveys}개</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{formatDate(admin.createdAt)}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                      admin.isActive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                    }`}>
                      {admin.isActive ? "활성" : "비활성"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <AdminManager adminId={admin.id} adminName={admin.name ?? admin.email} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add New Admin */}
      <Card className="border border-dashed border-indigo-300 bg-indigo-50/50 shadow-none">
        <CardContent className="p-6">
          <h3 className="font-semibold text-gray-900 mb-1">관리자 추가</h3>
          <p className="text-sm text-gray-500 mb-4">최상위 관리자만 새 관리자 계정을 생성할 수 있습니다.</p>
          <AdminManager isNew />
        </CardContent>
      </Card>
    </div>
  );
}
