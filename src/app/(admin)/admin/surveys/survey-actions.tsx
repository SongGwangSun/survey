"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { MoreHorizontal, PlayCircle, PauseCircle, Archive, Trash2 } from "lucide-react";

export default function SurveyActions({
  surveyId,
  currentStatus,
}: {
  surveyId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const updateStatus = async (status: string) => {
    setLoading(true);
    await fetch(`/api/surveys/${surveyId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
    setLoading(false);
  };

  const deleteSurvey = async () => {
    if (!confirm("정말 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) return;
    setLoading(true);
    await fetch(`/api/surveys/${surveyId}`, { method: "DELETE" });
    router.refresh();
    setLoading(false);
  };

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button variant="ghost" size="icon-sm" disabled={loading}>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={4}
          className="w-44 bg-white rounded-xl shadow-lg border border-gray-200 p-1 z-50"
        >
          {currentStatus === "DRAFT" && (
            <DropdownMenu.Item
              onSelect={() => updateStatus("ACTIVE")}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-emerald-700 hover:bg-emerald-50 cursor-pointer outline-none"
            >
              <PlayCircle className="h-4 w-4" /> 게시 시작
            </DropdownMenu.Item>
          )}
          {currentStatus === "ACTIVE" && (
            <DropdownMenu.Item
              onSelect={() => updateStatus("CLOSED")}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-amber-700 hover:bg-amber-50 cursor-pointer outline-none"
            >
              <PauseCircle className="h-4 w-4" /> 설문 마감
            </DropdownMenu.Item>
          )}
          {currentStatus === "CLOSED" && (
            <DropdownMenu.Item
              onSelect={() => updateStatus("ARCHIVED")}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-50 cursor-pointer outline-none"
            >
              <Archive className="h-4 w-4" /> 보관
            </DropdownMenu.Item>
          )}
          <DropdownMenu.Separator className="my-1 h-px bg-gray-100" />
          <DropdownMenu.Item
            onSelect={deleteSurvey}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 cursor-pointer outline-none"
          >
            <Trash2 className="h-4 w-4" /> 삭제
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
