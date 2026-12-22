"use client";

// 사이트 전체의 상단 주메뉴 — 화면을 내려도 항상 위에 붙어 있습니다.
//   왼쪽: "은혜의 밤 더라인" 점선 로고 그림(누르면 메인)
//   오른쪽: 멤버십 가입(운영자는 관리자 모드, 멤버십 회원은 금색 "멤버십 회원") · 메뉴(줄 3개 → 전체 화면 서브 메뉴, components/site/SiteMenuPanel.js) · 로그인(로그인했으면 로그아웃)
// 이동할 곳은 lib/siteHeader.js(SiteHeaderMenu)가 정합니다.

import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import { usePathname } from "next/navigation";
import { LogOut, Menu, UserRound } from "lucide-react";
import SiteMenuPanel from "@/components/site/SiteMenuPanel";
import { MemberBadge } from "@/components/subscription/MembershipCta";
import { useViewer } from "@/components/ViewerProvider";
import { PLATFORM_TITLE } from "@/lib/mockData";
import { SiteHeaderMenu } from "@/lib/siteHeader";

const ICON_BUTTON = "-mr-2 flex h-10 w-10 items-center justify-center rounded-full text-stone-800 transition hover:bg-stone-100";

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const viewer = useViewer();
  const pathname = usePathname();
  const account = SiteHeaderMenu.account(viewer, pathname);
  const primary = SiteHeaderMenu.primaryAction(viewer);

  return (
    <>
      <header data-hide-while-playing className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-3xl items-center gap-2 px-4 sm:h-20">
          <Link href={SiteHeaderMenu.HOME} aria-label={`${PLATFORM_TITLE} 메인으로`} className="mr-auto shrink-0">
            <Image
              src={SiteHeaderMenu.LOGO.src}
              alt={PLATFORM_TITLE}
              width={SiteHeaderMenu.LOGO.width}
              height={SiteHeaderMenu.LOGO.height}
              priority
              className="h-10 w-auto sm:h-[47px]"
            />
          </Link>

          {primary.kind === "member" ? (
            <MemberBadge size="sm" />
          ) : (
            <Link
              href={primary.href}
              className="whitespace-nowrap rounded-full bg-night-500 px-3.5 py-2 text-[0.8125rem] font-semibold text-white shadow-sm transition hover:bg-night-600 sm:px-4 sm:text-sm"
            >
              {primary.label}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-label="메뉴 열기"
            className="flex h-10 w-10 items-center justify-center rounded-full text-stone-800 transition hover:bg-stone-100"
          >
            <Menu size={24} strokeWidth={1.8} />
          </button>
          {account.kind === "logout" ? (
            <form
              action={account.action}
              method="post"
              onSubmit={(e) => {
                if (!window.confirm(account.confirm)) e.preventDefault();
              }}
            >
              <button type="submit" aria-label={account.label} className={ICON_BUTTON}>
                <LogOut size={22} strokeWidth={1.8} />
              </button>
            </form>
          ) : (
            <Link href={account.href} aria-label={account.label} className={ICON_BUTTON}>
              <UserRound size={23} strokeWidth={1.8} />
            </Link>
          )}
        </div>
      </header>
      {/* 상단바의 흐림 효과 안에 두면 전체 화면으로 안 펼쳐져서 바깥에 둡니다. */}
      <SiteMenuPanel open={menuOpen} onClose={closeMenu} />
    </>
  );
}
