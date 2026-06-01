"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { UserPlus, Trash2 } from "lucide-react";

interface AdminManagerProps {
  adminId?: string;
  adminName?: string;
  isNew?: boolean;
}

export default function AdminManager({ adminId, adminName, isNew }: AdminManagerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "ADMIN" });
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!form.name || !form.email || !form.password) return;
    setSaving(true);
    await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setOpen(false);
    setSaving(false);
    setForm({ name: "", email: "", password: "", role: "ADMIN" });
    router.refresh();
  };

  const handleDelete = async () => {
    if (!adminId || !confirm(`${adminName} 계정을 비활성화하시겠습니까?`)) return;
    await fetch(`/api/users/${adminId}`, { method: "PATCH", body: JSON.stringify({ isActive: false }), headers: { "Content-Type": "application/json" } });
    router.refresh();
  };

  if (isNew) {
    return (
      <>
        <Button onClick={() => setOpen(true)} className="gap-2" size="sm">
          <UserPlus className="h-4 w-4" />
          새 관리자 추가
        </Button>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>새 관리자 계정 생성</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>이름</Label>
                <Input placeholder="관리자 이름" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>이메일</Label>
                <Input type="email" placeholder="admin@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>비밀번호</Label>
                <Input type="password" placeholder="6자 이상" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>역할</Label>
                <Select value={form.role} onValueChange={v => setForm({ ...form, role: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">관리자</SelectItem>
                    <SelectItem value="SUPERADMIN">최상위 관리자</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>취소</Button>
              <Button onClick={handleCreate} disabled={saving}>
                {saving ? "생성 중..." : "생성하기"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <button
      onClick={handleDelete}
      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
      title={`${adminName} 비활성화`}
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
