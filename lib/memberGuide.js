// 회원 안내(/members) — 더 라인의 회원 종류와 각각 할 수 있는 일. 이용약관(lib/legalDocuments.js)·
// 멤버십 안내(components/subscription/PricingView.js)·고객지원(lib/support.js)와 같은 내용을 한곳에 모았습니다.
// 후원회원은 내용이 정해지면 TYPES에 채웁니다.

import { Headphones, Megaphone, MessageCircle, Vote } from "lucide-react";
import { AuthPaths } from "@/lib/auth";
import { FeatureFlags } from "@/lib/featureFlags";
import { Slogan } from "@/lib/slogan";
import { MembershipOffer } from "@/lib/subscription";

export class MemberGuide {
  static PATH = "/members";
  static TITLE = "회원 안내";
  static SLOGAN = new Slogan("말씀과 함께하는 하루,\n*나에게 맞는 방법으로\n함께합니다.*");
  static MEMBERSHIP_MONTHLY_FEE = "5,000원";

  /** 요금제 화면의 혜택 목록. */
  static MEMBERSHIP_BENEFITS = Object.freeze(
    [
      { icon: Megaphone, text: `THE LINE이 제공하는 ${MembershipOffer.BENEFIT}를 받습니다.` },
      { icon: Vote, text: "정관에 따른 사업을 결정하고 참여합니다." },
      { icon: MessageCircle, text: "카카오톡 오픈채팅에 참여합니다.", enabled: FeatureFlags.OPEN_CHAT },
      { icon: Headphones, text: "콘텐츠 듣기와 댓글은 구독회원도 무료입니다." },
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
        features: [`더 라인이 제공하는 ${MembershipOffer.BENEFIT}를 받습니다.`],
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
