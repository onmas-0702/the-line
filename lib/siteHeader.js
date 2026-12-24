// 사이트 전체 상단 주메뉴(components/site/SiteHeader.js)의 규칙 — 로고, "멤버십 가입"(운영자는 "관리자 모드"),
// 메뉴(줄 3개), 계정 버튼이 어디로 가는지 정합니다.

import { AboutTheLine, TheLineManagement, TheLineStore } from "@/lib/aboutTheLine";
import { AccessPolicy } from "@/lib/access";
import { ContentMenu } from "@/lib/contentMenu";
import { AuthPaths } from "@/lib/auth";
import { Channel, ChannelSlug } from "@/lib/channel";
import { MemberGuide } from "@/lib/memberGuide";
import { MembershipOffer, SubscriptionPaths } from "@/lib/subscription";

export class SiteHeaderMenu {
  static HOME = "/";
  /** 왼쪽 위 로고 그림(배경 투명, 739×360). */
  static LOGO = Object.freeze({ src: "/brand/logo-wordmark.webp", width: 739, height: 360 });
  /** 오른쪽 위 강조 버튼 — 멤버십(요금제) 화면으로. 유료 구독이라 "후원"이 아니라 "멤버십"으로 부릅니다. */
  static MEMBERSHIP = Object.freeze({ label: MembershipOffer.JOIN_LABEL, href: MembershipOffer.PATH });
  /** 운영자에게는 같은 자리에 "관리자 모드" — 바로 스튜디오(제작·콘텐츠 관리·디자인…)로. */
  static ADMIN_MODE = Object.freeze({ label: "관리자 모드", href: `/${ChannelSlug.DEFAULT}/${Channel.STUDIO}` });

  /** 오른쪽 위 강조 버튼 — 운영자면 관리자 모드, 아니면 멤버십 가입. */
  /** 운영자 → 관리자 모드, 멤버십 회원 → 금색 "멤버십 회원" 표시(kind: "member"), 그 외 → 멤버십 가입. */
  static primaryAction(viewer) {
    if (AccessPolicy.isAdmin(viewer)) return SiteHeaderMenu.ADMIN_MODE;
    if (MembershipOffer.isMember(viewer)) return { kind: "member" };
    return SiteHeaderMenu.MEMBERSHIP;
  }
  /** 메뉴 화면 맨 위 버튼(같은 곳으로). */
  static MEMBERSHIP_SHORTCUT = Object.freeze({ label: "멤버십 바로가기", href: MembershipOffer.PATH });

  /** 줄 3개 버튼으로 여는 서브 메뉴 — 아직 구성 중이라 자리만 잡아 둡니다.
   *  항목에 href를 넣으면 그 화면으로 가는 링크가 되고, 없으면 글자만 보입니다.
   *  titleSize(px)를 주면 그 제목만 글자 크기를 바꿉니다(기본 22px). */
  static SECTIONS = Object.freeze([
    {
      title: "소개",
      items: [
        { label: AboutTheLine.TITLE, href: AboutTheLine.PATH },
        { label: TheLineManagement.TITLE, href: TheLineManagement.PATH },
      ],
    },
    {
      title: ContentMenu.TITLE,
      items: [ContentMenu.MEDITATION, ...SiteHeaderMenu.#items(ContentMenu.UPCOMING)],
    },
    {
      title: "참여",
      items: [
        { label: MemberGuide.TITLE, href: MemberGuide.PATH },
        { label: MembershipOffer.MANAGE_LABEL, href: SubscriptionPaths.MANAGE },
        { label: TheLineStore.MENU_LABEL, href: TheLineStore.PATH },
      ],
    },
    { title: "소식", items: SiteHeaderMenu.#items(["선교소식(준비중)", "공지사항", "기술지원문의"]) },
  ]);

  static #items(labels) {
    return labels.map((label) => ({ label, href: null }));
  }

  /** 오른쪽 끝 계정 버튼 — 로그인 전이면 사람 모양(로그인 화면, 거기서 회원가입도), 로그인했으면
   *  로그아웃 아이콘(한 번 더 묻고 POST로 로그아웃). */
  static account(viewer, pathname) {
    return viewer?.isSignedIn
      ? { kind: "logout", label: "로그아웃", action: AuthPaths.LOGOUT, confirm: "로그아웃할까요?" }
      : { kind: "login", label: "로그인", href: AuthPaths.login(pathname) };
  }
}
