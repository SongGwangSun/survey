import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Survey Platform | 설문 관리 플랫폼",
  description: "분류 생성, 설문 작성, 결과 분석까지 한번에 관리하는 설문 플랫폼",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
