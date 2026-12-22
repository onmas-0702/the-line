import MyPageOverview from "@/components/mypage/MyPageOverview";
import { MyPageMenu } from "@/lib/myPage";
import { PageGuard } from "@/lib/pageGuard";

// 마이 페이지 첫 화면 — 내 정보·구독 상태와 메뉴 바로가기.
export default async function MyPage() {
  await PageGuard.requireSignIn(MyPageMenu.BASE_PATH);
  return <MyPageOverview />;
}
