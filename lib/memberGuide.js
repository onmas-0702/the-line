// 회원 안내(/members) — 더 라인의 회원 종류와 각각 할 수 있는 일. 이용약관(lib/legalDocuments.js)·
// 멤버십 안내(components/subscription/PricingView.js)·고객지원(lib/support.js)와 같은 내용을 한곳에 모았습니다.
// 후원회원은 내용이 정해지면 TYPES에 채웁니다.

import { BookOpen, Bookmark, Megaphone, MessageCircle, NotebookPen } from "lucide-react";
import { AuthPaths } from "@/lib/auth";
import { FeatureFlags } from "@/lib/featureFlags";
import { MembershipOffer } from "@/lib/subscription";

export class MemberGuide {
  static PATH = "/members";
  static TITLE = "회원 안내";
  static MEMBERSHIP_MONTHLY_FEE = "5,000원";

  /** 멤버십 회원만 쓰는 기능(요금제 화면과 같은 목록). */
  static MEMBERSHIP_BENEFITS = Object.freeze(
    [
      { icon: Megaphone, text: "운영자 공지를 마이 페이지에서 바로 확인" },
      { icon: Bookmark, text: "좋아요·담아두기한 메시지를 모아 보고 검색" },
      { icon: NotebookPen, text: "메시지마다 나만의 감상일기 기록" },
      { icon: MessageCircle, text: "카카오톡 오픈채팅 커뮤니티 참여", enabled: FeatureFlags.OPEN_CHAT },
      { icon: BookOpen, text: "모든 메시지 듣기·댓글은 무료회원도 그대로" },
    ].filter((benefit) => benefit.enabled !== false)
  );

  /** 회원 종류 — 후원회원 · 멤버십 회원 · 구독회원 순서. */
  static types() {
    return [
      {
        key: "supporter",
        name: "후원회원",
        price: "준비 중",
        summary: "일정 금액을 후원하여 더 라인의 선교·구제사업을 돕습니다.",
        features: [],
        action: null,
      },
      {
        key: "membership",
        name: "멤버십 회원",
        price: `월 후원 ${MemberGuide.MEMBERSHIP_MONTHLY_FEE}`,
        summary: "더 라인의 정관에 동의하고, 정관에 따른 사업을 결정하고 참여합니다.",
        features: ["더 라인이 제공하는 정보와 공지, 재정보고를 받습니다."],
        action: { label: "멤버십 참여하기", href: MembershipOffer.PATH, membership: true },
      },
      {
        key: "subscriber",
        name: "구독회원",
        price: "무료",
        summary: "더 라인에 가입하고 매일 묵상을 받습니다.",
        features: [],
        action: { label: "가입하기", href: AuthPaths.signup(MemberGuide.PATH) },
        cardLink: true, // 카드 어디를 눌러도 회원 가입 화면으로
      },
    ];
  }
}
