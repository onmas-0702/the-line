// 사이트 전체 상단 주메뉴(components/site/SiteHeader.js)의 규칙 — 글자 로고, "바로 후원하기",
// 메뉴(줄 3개), 계정 버튼이 어디로 가는지 정합니다.

import { AuthPaths } from "@/lib/auth";
import { MyPageMenu } from "@/lib/myPage";
import { MembershipOffer } from "@/lib/subscription";

export class SiteHeaderMenu {
  static HOME = "/";
  /** 오른쪽 위 강조 버튼 — 지금은 멤버십(요금제) 화면으로 갑니다. */
  static DONATE = Object.freeze({ label: "바로 후원하기", href: MembershipOffer.PATH });

  /** 사람 모양 버튼 — 로그인 전이면 로그인(끝나면 지금 화면으로), 로그인했으면 마이 페이지. */
  static account(viewer, pathname) {
    return viewer?.isSignedIn
      ? { label: MyPageMenu.TITLE, href: MyPageMenu.BASE_PATH }
      : { label: "로그인", href: AuthPaths.login(pathname) };
  }
}
