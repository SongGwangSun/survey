import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create users
  const superadminPassword = await bcrypt.hash("superadmin123", 10);
  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  const superadmin = await prisma.user.upsert({
    where: { email: "superadmin@survey.kr" },
    update: {},
    create: {
      email: "superadmin@survey.kr",
      name: "최상위 관리자",
      password: superadminPassword,
      role: "SUPERADMIN",
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@survey.kr" },
    update: {},
    create: {
      email: "admin@survey.kr",
      name: "관리자",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "user@survey.kr" },
    update: {},
    create: {
      email: "user@survey.kr",
      name: "테스트 사용자",
      password: userPassword,
      role: "USER",
    },
  });

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { id: "cat-1" },
      update: {},
      create: {
        id: "cat-1",
        name: "고객 만족도",
        description: "제품 및 서비스에 대한 고객 만족도 조사",
        color: "#6366f1",
        icon: "star",
        order: 1,
      },
    }),
    prisma.category.upsert({
      where: { id: "cat-2" },
      update: {},
      create: {
        id: "cat-2",
        name: "직원 만족도",
        description: "직원 복지 및 근무환경 만족도 조사",
        color: "#10b981",
        icon: "users",
        order: 2,
      },
    }),
    prisma.category.upsert({
      where: { id: "cat-3" },
      update: {},
      create: {
        id: "cat-3",
        name: "시장 조사",
        description: "시장 트렌드 및 소비자 행동 조사",
        color: "#f59e0b",
        icon: "trending-up",
        order: 3,
      },
    }),
    prisma.category.upsert({
      where: { id: "cat-4" },
      update: {},
      create: {
        id: "cat-4",
        name: "교육 평가",
        description: "교육 프로그램 및 강의 만족도 평가",
        color: "#ef4444",
        icon: "book-open",
        order: 4,
      },
    }),
  ]);

  // Create sample survey
  const survey = await prisma.survey.upsert({
    where: { id: "survey-1" },
    update: {},
    create: {
      id: "survey-1",
      title: "2026 고객 만족도 조사",
      description: "저희 서비스를 이용해 주셔서 감사합니다. 더 나은 서비스 제공을 위해 잠시 시간을 내어 설문에 응해 주시면 감사하겠습니다.",
      categoryId: "cat-1",
      createdById: admin.id,
      status: "ACTIVE",
      isAnonymous: true,
      startDate: new Date("2026-01-01"),
      endDate: new Date("2026-12-31"),
    },
  });

  // Create questions
  const q1 = await prisma.question.upsert({
    where: { id: "q-1" },
    update: {},
    create: {
      id: "q-1",
      surveyId: "survey-1",
      text: "전반적인 서비스 만족도를 평가해 주세요.",
      type: "RATING",
      order: 1,
      isRequired: true,
    },
  });

  const q2 = await prisma.question.upsert({
    where: { id: "q-2" },
    update: {},
    create: {
      id: "q-2",
      surveyId: "survey-1",
      text: "어떤 서비스를 주로 이용하십니까?",
      type: "SINGLE_CHOICE",
      order: 2,
      isRequired: true,
      options: {
        create: [
          { id: "opt-2-1", text: "온라인 쇼핑", order: 1 },
          { id: "opt-2-2", text: "고객 상담", order: 2 },
          { id: "opt-2-3", text: "배송 서비스", order: 3 },
          { id: "opt-2-4", text: "반품/교환", order: 4 },
        ],
      },
    },
  });

  const q3 = await prisma.question.upsert({
    where: { id: "q-3" },
    update: {},
    create: {
      id: "q-3",
      surveyId: "survey-1",
      text: "개선이 필요한 부분을 모두 선택해 주세요.",
      type: "MULTIPLE_CHOICE",
      order: 3,
      isRequired: false,
      options: {
        create: [
          { id: "opt-3-1", text: "배송 속도", order: 1 },
          { id: "opt-3-2", text: "제품 품질", order: 2 },
          { id: "opt-3-3", text: "고객 응대", order: 3 },
          { id: "opt-3-4", text: "가격 정책", order: 4 },
          { id: "opt-3-5", text: "앱/웹 편의성", order: 5 },
        ],
      },
    },
  });

  const q4 = await prisma.question.upsert({
    where: { id: "q-4" },
    update: {},
    create: {
      id: "q-4",
      surveyId: "survey-1",
      text: "추가적인 의견이나 건의사항을 자유롭게 작성해 주세요.",
      type: "LONG_TEXT",
      order: 4,
      isRequired: false,
    },
  });

  console.log("✅ Seed completed!");
  console.log("📧 Accounts:");
  console.log("  superadmin@survey.kr / superadmin123 (최상위 관리자)");
  console.log("  admin@survey.kr / admin123 (관리자)");
  console.log("  user@survey.kr / user123 (일반 사용자)");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
