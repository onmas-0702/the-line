import MyPageShell from "@/components/mypage/MyPageShell";
import { AdminGuard } from "@/lib/memberAdminServer";

export const metadata = { title: "마이 페이지" };

// 마이 페이지는 로그인한 사람만 — 로그인 뒤 원래 가려던 메뉴로 돌아오도록 각 화면(page.js)이 확인합니다. 메뉴별 권한(구독자 전용)은 각 섹션 화면이 FeatureGate로 확인합니다.
export default async function MyPageLayout({ children }) {
  const admin = await AdminGuard.check();
  return <MyPageShell isAdmin={admin.allowed}>{children}</MyPageShell>;
}
