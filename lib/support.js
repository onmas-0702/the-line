// 고객지원(/support) — 문의 방법과 자주 묻는 질문. 앱스토어·구글 플레이에 등록할 "지원 URL"이기도 합니다.
//   SupportContact — 문의 창구(이메일·전화)와 답변 안내
//   PlatformInquiry — 플랫폼 제작 문의(/platform-inquiry)의 문구와 연락처
//   SupportFaq     — 질문 묶음(주제별). 문구는 여기서만 고칩니다.

import { FeatureKey } from "@/lib/features";
import { PLATFORM_INFO } from "@/lib/mockData";
import { Slogan } from "@/lib/slogan";
import { MembershipOffer, SubscriptionPaths } from "@/lib/subscription";
import { YearlyRenewal } from "@/lib/yearlyRenewal";

export class SupportContact {
  static PATH = "/support";
  static RESPONSE_TIME = "평일 기준 하루 안에 답변합니다. 주말·공휴일에 보낸 문의는 다음 평일에 답변합니다.";

  static get email() {
    return PLATFORM_INFO.email;
  }

  static get phone() {
    return PLATFORM_INFO.phone;
  }

  /** 메일 앱을 열 때 제목을 미리 채웁니다. */
  static mailto(subject = "[THE LINE] 문의") {
    return `mailto:${SupportContact.email}?subject=${encodeURIComponent(subject)}`;
  }
}

/** 소식 > 플랫폼 제작 문의 — 고객지원과 받는 곳이 다릅니다. */
export class PlatformInquiry {
  static PATH = "/platform-inquiry";
  static TITLE = "플랫폼 제작 문의";
  static SLOGAN = new Slogan(`*${PlatformInquiry.TITLE}*`);
  static GUIDE = "플랫폼 제작에 관한 문의는 아래 이메일이나 전화로 받습니다.";
  static EMAIL = "mun9s@hanmail.net";
  static PHONE = "010-7931-1424";
  static MANAGER = "(담당자 : 정문규)";

  static get mailto() {
    return `mailto:${PlatformInquiry.EMAIL}?subject=${encodeURIComponent(`[THE LINE] ${PlatformInquiry.TITLE}`)}`;
  }

  static get tel() {
    return `tel:${PlatformInquiry.PHONE.replaceAll("-", "")}`;
  }
}

export class SupportFaq {
  /** switchKey: 기능 관리에서 켰을 때만 보이는 안내(FeatureKey). */
  constructor({ id, topic, items, switchKey = null }) {
    this.id = id;
    this.switchKey = switchKey;
    this.topic = topic;
    this.items = Object.freeze(items.map((item) => Object.freeze({ ...item })));
    Object.freeze(this);
  }

  static ALL = Object.freeze([
    new SupportFaq({
      id: "account",
      topic: "회원가입·로그인",
      items: [
        {
          q: "회원가입은 필수입니까?",
          a: "필수가 아닙니다. 모든 콘텐츠는 가입하지 않아도 무료로 들을 수 있습니다. 댓글·좋아요를 남기려면 무료 회원가입이 필요합니다.",
        },
        {
          q: "로그인이 되지 않습니다.",
          a: "가입할 때 쓴 방법(이메일·구글·카카오)으로 로그인해야 합니다. 이메일로 가입했다면 로그인 화면의 '비밀번호 찾기'에서 새 비밀번호를 만들 수 있습니다. 그래도 되지 않으면 가입한 이메일 주소를 적어 문의하시기 바랍니다.",
        },
        {
          q: "\"이용이 정지된 계정\"이라고 표시됩니다.",
          a: "운영 정책을 어긴 계정은 이용이 정지될 수 있습니다. 잘못 정지되었다고 판단되면 가입한 이메일 주소를 적어 문의하시기 바랍니다.",
        },
      ],
    }),
    new SupportFaq({
      id: "membership",
      topic: "멤버십(구독)·결제",
      items: [
        {
          q: "멤버십에 가입하면 무엇이 달라집니까?",
          a: `THE LINE이 제공하는 ${MembershipOffer.BENEFIT}를 받고, 정관에 따른 사업을 결정하고 참여합니다. 콘텐츠 듣기는 가입하지 않아도 무료입니다.`,
        },
        {
          q: "결제는 언제 이루어집니까?",
          a: `월간은 가입한 날 첫 결제가 되고, 그 뒤로 한 달마다 같은 날에 자동으로 결제됩니다. 연간은 가입할 때 1년 이용료를 한 번만 결제하며, 자동으로 다시 결제되지 않습니다. ${YearlyRenewal.GUIDE}`,
        },
        {
          q: "해지는 어떻게 합니까?",
          a: `월간 멤버십은 ${MembershipOffer.MANAGE_GUIDE} 언제든 해지할 수 있습니다. 해지해도 이미 결제한 기간이 끝날 때까지는 계속 이용할 수 있고, 다음 결제일부터 결제되지 않습니다. 연간 멤버십은 자동으로 다시 결제되지 않으므로 따로 해지할 필요가 없습니다.`,
          link: { href: SubscriptionPaths.MANAGE, label: "멤버십 관리로 가기" },
        },
        {
          q: "환불받을 수 있습니까?",
          a: "결제 후 7일 이내이고 멤버십 혜택을 이용하지 않았다면 전액 환불됩니다. 자세한 기준은 이용약관의 환불정책에서 확인할 수 있습니다.",
          link: { href: "/terms#refund", label: "환불정책 보기" },
        },
      ],
    }),
    new SupportFaq({
      id: "community",
      topic: "댓글·신고·차단",
      switchKey: FeatureKey.COMMENT_MODERATION,
      items: [
        {
          q: "불쾌한 댓글은 어떻게 신고합니까?",
          a: "댓글 옆 ⋯ 메뉴에서 '신고하기'를 누르면 됩니다. 운영진이 24시간 안에 확인해 숨기거나 삭제합니다. 신고한 댓글은 신고한 사람의 화면에서 바로 사라집니다.",
        },
        {
          q: "특정 회원의 댓글을 보지 않을 수 있습니까?",
          a: "댓글 옆 ⋯ 메뉴에서 '이 사람 차단하기'를 누르면 그 회원의 댓글이 보이지 않습니다. 차단은 계정 화면에서 언제든 해제할 수 있습니다.",
          link: { href: "/mypage/account", label: "계정으로 가기" },
        },
      ],
    }),
    new SupportFaq({
      id: "leave",
      topic: "회원 탈퇴·개인정보",
      items: [
        {
          q: "탈퇴는 어떻게 합니까?",
          a: "로그인한 뒤 계정 화면의 '탈퇴하기'에서 바로 할 수 있습니다. 탈퇴하면 계정과 기록이 삭제되며 되돌릴 수 없습니다. 멤버십을 이용 중이면 먼저 해지해야 합니다.",
          link: { href: "/mypage/account", label: "계정으로 가기" },
        },
        {
          q: "개인정보는 어떻게 관리됩니까?",
          a: "개인정보처리방침에서 수집하는 정보, 보관 기간, 파기 방법을 확인할 수 있습니다.",
          link: { href: "/privacy", label: "개인정보처리방침 보기" },
        },
      ],
    }),
  ]);

  static visibleFor(features) {
    return SupportFaq.ALL.filter((group) => features.allows(group));
  }
}
