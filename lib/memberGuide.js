// 회원 안내(/members) — THE LINE의 회원 종류와 각각 할 수 있는 일. 이용약관(lib/legalDocuments.js)·
// 멤버십 안내(components/subscription/PricingView.js)·고객지원(lib/support.js)와 같은 내용을 한곳에 모았습니다.
// 후원회원·일반회원의 뜻은 이용약관 제1조와 같아야 합니다.

import { Headphones, HeartHandshake, Megaphone, MessageCircle, Vote } from "lucide-react";
import { AuthPaths } from "@/lib/auth";
import { FeatureKey } from "@/lib/features";
import { Slogan } from "@/lib/slogan";
import { MembershipOffer } from "@/lib/subscription";

export class MemberGuide {
  static PATH = "/members";
  static TITLE = "회원 안내";
  static SLOGAN = new Slogan("말씀과 함께하는 하루,\n*나에게 맞는 방법으로\n함께합니다.*");
  static MEMBERSHIP_MONTHLY_FEE = "5,000원";

  /** 요금제 화면의 혜택 목록. */
  static membershipBenefits(features) {
    return [
      { icon: Megaphone, text: `THE LINE이 제공하는 ${MembershipOffer.BENEFIT}를 받습니다.` },
      { icon: HeartHandshake, text: "후원금은 선교 및 구제사업에 사용됩니다." },
      { icon: Vote, text: "정관에 따른 사업을 결정하고 참여합니다." },
      { icon: MessageCircle, text: "카카오톡 오픈채팅에 참여합니다.", switchKey: FeatureKey.OPEN_CHAT },
      { icon: Headphones, text: "콘텐츠 듣기와 댓글은 일반회원도 무료입니다." },
    ].filter((benefit) => features.allows(benefit));
  }

  /** 회원 종류 — 후원회원 · 멤버십 회원 · 일반회원 순서. price가 null이면 금액 자리를 비웁니다. */
  static types() {
    return [
      {
        key: "supporter",
        name: "후원회원",
        price: null,
        summary: "선교·구제를 목적으로 정기결제 이외의 특별 금액을 후원하는 회원입니다.",
        features: [],
        action: null,
      },
      {
        key: "membership",
        name: "멤버십 회원",
        price: `월 후원 ${MemberGuide.MEMBERSHIP_MONTHLY_FEE}`,
        summary: "THE LINE의 정관에 동의하고, 정관에 따른 사업을 결정하고 참여합니다.",
        features: ["후원금은 선교와 구제 사업에 사용됩니다.", `THE LINE이 제공하는 ${MembershipOffer.BENEFIT}를 받습니다.`],
        action: { label: "멤버십 참여하기", href: MembershipOffer.PATH, membership: true },
      },
      {
        key: "subscriber",
        name: "일반회원",
        price: "무료",
        summary: "THE LINE에 가입하고 매일 묵상 콘텐츠를 청취할 수 있습니다.",
        features: ["THE LINE의 콘텐츠와 관련된 소식을 알림으로 제공합니다."],
        action: { label: "가입하기", href: AuthPaths.signup(MemberGuide.PATH) },
        cardLink: true, // 카드 어디를 눌러도 회원 가입 화면으로
        guestOnly: true, // 이미 로그인한 사람에게는 가입 버튼을 보이지 않음
      },
    ];
  }

  /** 보는 사람에 맞춘 회원 종류 — 로그인한 사람에게는 "가입하기"를 뺍니다(눌러도 이 화면으로 되돌아와서). */
  static typesFor(viewer) {
    return MemberGuide.types().map((type) => (type.guestOnly && viewer.isSignedIn ? { ...type, action: null, cardLink: false } : type));
  }
}
