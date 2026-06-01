import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const role = req.auth?.user?.role;

  const isAuthPage = nextUrl.pathname.startsWith("/login") || nextUrl.pathname.startsWith("/register");
  // 설문 참여 및 목록은 로그인 없이 공개 접근 허용
  const isPublicSurveyPage =
    nextUrl.pathname.startsWith("/survey/") ||
    nextUrl.pathname === "/surveys" ||
    nextUrl.pathname === "/";

  // 로그인 필요 페이지: 내 대시보드, 참여내역
  const isUserProtected =
    nextUrl.pathname.startsWith("/dashboard") ||
    nextUrl.pathname.startsWith("/history");

  const isAdminPage = nextUrl.pathname.startsWith("/admin");
  const isSuperadminPage = nextUrl.pathname.startsWith("/superadmin");

  if (isAuthPage && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (isPublicSurveyPage) {
    return NextResponse.next();
  }

  if ((isUserProtected || isAdminPage || isSuperadminPage) && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (isAdminPage && role === "USER") {
    return NextResponse.redirect(new URL("/surveys", req.url));
  }

  if (isSuperadminPage && role !== "SUPERADMIN") {
    return NextResponse.redirect(new URL("/surveys", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|public).*)",
  ],
};
