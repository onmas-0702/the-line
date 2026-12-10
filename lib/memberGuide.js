// 회원 안내(/members) — 더 라인의 회원 종류와 각각 할 수 있는 일. 이용약관(lib/legalDocuments.js)·
// 멤버십 안내(components/subscription/PricingView.js)·FAQ(lib/support.js)와 같은 내용을 한곳에 모았습니다.
// 후원회원은 내용이 정해지면 TYPES에 채웁니다.

import { BookOpen, Bookmark, Images, Megaphone, MessageCircle, NotebookPen } from "lucide-react";
import { AuthPaths } from "@/lib/auth";
import { FeatureFlags } from "@/lib/featureFlags";
import { MembershipOffer } from "@/lib/subscription";

export class MemberGuide {
  static PATH = "/members";
  static TITLE = "회원 안내";

  /** 멤버십 회원만 쓰는 기능(요금제 화면과 같은 목록). */
  static MEMBERSHIP_BENEFITS = Object.freeze(
    [
      { icon: Megaphone, text: "운영자 공지를 마이 페이지에서 바로 확인" },
      { icon: Bookmark, text: "좋아요·담아두기한 메시지를 모아 보고 검색" },
      { icon: NotebookPen, text: "메시지마다 나만의 감상일기 기록" },
      { icon: Images, text: "이미지 갤러리 원본·모바일 배경이미지 다운로드, 마이 갤러리" },
      { icon: MessageCircle, text: "카카오톡 오픈채팅 커뮤니티 참여", enabled: FeatureFlags.OPEN_CHAT },
      { icon: BookOpen, text: "모든 메시지 듣기·댓글은 무료회원도 그대로" },
    ].filter((benefit) => benefit.enabled !== false)
  );

  /** 회원 종류 — plans(멤버십 요금제 목록)로 가격 줄을 만듭니다. */
  static types(plans = []) {
    const prices = plans.map((plan) => `${plan.isYearly ? "연" : "월"} ${plan.priceLabel}`).join(" · ");
    return [
      {
        key: "free",
        name: "무료회원",
        price: "가입비 없음",
        summary: "이메일이나 구글·카카오로 가입하면 누구나 무료회원이에요.",
        features: ["모든 메시지 듣기(가입하지 않아도 들을 수 있어요)", "메시지에 댓글·좋아요 남기기"],
        action: { label: "무료로 가입하기", href: AuthPaths.signup(MemberGuide.PATH) },
        cardLink: true, // 카드 어디를 눌러도 회원 가입 화면으로
      },
      {
        key: "membership",
        name: "멤버십 회원",
        price: prices || "월간 · 연간",
        summary: "무료회원 기능에 더해, 메시지를 더 깊이 누리는 기능을 함께 써요.",
        features: MemberGuide.MEMBERSHIP_BENEFITS.map((b) => b.text).filter((t) => !t.startsWith("모든 메시지")),
        action: { label: "멤버십 참여하기", href: MembershipOffer.PATH, membership: true },
      },
      {
        key: "supporter",
        name: "후원회원",
        price: "준비 중",
        summary: "더 라인의 사역을 함께 세워 가는 후원회원 제도를 준비하고 있어요. 곧 안내해 드릴게요.",
        features: [],
        action: null,
      },
    ];
  }
}
