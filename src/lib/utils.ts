import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatDateTime(date: Date | string) {
  return new Date(date).toLocaleString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getStatusLabel(status: string) {
  const map: Record<string, string> = {
    DRAFT: "초안",
    ACTIVE: "진행중",
    CLOSED: "마감",
    ARCHIVED: "보관",
  };
  return map[status] ?? status;
}

export function getStatusColor(status: string) {
  const map: Record<string, string> = {
    DRAFT: "bg-gray-100 text-gray-700",
    ACTIVE: "bg-green-100 text-green-700",
    CLOSED: "bg-red-100 text-red-700",
    ARCHIVED: "bg-yellow-100 text-yellow-700",
  };
  return map[status] ?? "bg-gray-100 text-gray-700";
}

export function getQuestionTypeLabel(type: string) {
  const map: Record<string, string> = {
    SHORT_TEXT: "단답형",
    LONG_TEXT: "장문형",
    SINGLE_CHOICE: "단일 선택",
    MULTIPLE_CHOICE: "복수 선택",
    RATING: "별점",
    SCALE: "척도",
    DATE: "날짜",
    EMAIL: "이메일",
  };
  return map[type] ?? type;
}

export function getRoleLabel(role: string) {
  const map: Record<string, string> = {
    USER: "일반 사용자",
    ADMIN: "관리자",
    SUPERADMIN: "최상위 관리자",
  };
  return map[role] ?? role;
}
