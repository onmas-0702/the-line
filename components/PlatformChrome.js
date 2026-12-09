"use client";

// 플랫폼 공용 화면의 메뉴 — 마이 페이지·멤버십 가입·약관·개인정보처리방침·고객지원은 스튜디오처럼 위 메뉴줄 없이
// 아래 아이콘 줄(BottomNav, 홈 버튼 포함) — 이 화면들은 맨 위에 이전 버튼(BackButton)을 둡니다.
// 맨 위 주메뉴는 모든 화면 공통(app/layout.js의 SiteHeader).

import { usePathname } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import { Channel, ChannelSlug } from "@/lib/channel";
import { MyPageMenu } from "@/lib/myPage";
import { SubscriptionPaths } from "@/lib/subscription";
import { SupportContact } from "@/lib/support";

/** 위 메뉴줄 대신 아래 아이콘 줄을 쓰는 화면. */
const BOTTOM_NAV_PATHS = [MyPageMenu.BASE_PATH, SubscriptionPaths.PRICING, "/terms", "/privacy", SupportContact.PATH];

export default function PlatformChrome() {
  const pathname = usePathname();
  const home = `/${ChannelSlug.DEFAULT}`;

  if (BOTTOM_NAV_PATHS.some((base) => pathname === base || pathname.startsWith(`${base}/`))) {
    return <BottomNav homeHref={home} studioHref={`${home}/${Channel.STUDIO}`} pathname={pathname} />;
  }

  // 나머지 화면(로그인·회원가입 등)은 맨 위 주메뉴(SiteHeader)만.
  return null;
}
