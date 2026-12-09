"use client";

// 사이트 전체의 상단 주메뉴 — 화면을 내려도 항상 위에 붙어 있습니다.
//   왼쪽: "은혜의 밤, The line" 글자 로고(누르면 메인)
//   오른쪽: 멤버십 가입 · 메뉴(줄 3개 → 전체 화면 서브 메뉴, components/site/SiteMenuPanel.js) · 로그인/마이 페이지
// 이동할 곳은 lib/siteHeader.js(SiteHeaderMenu)가 정합니다.

import Link from "next/link";
import { useCallback, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, UserRound } from "lucide-react";
import SiteMenuPanel from "@/components/site/SiteMenuPanel";
import { useViewer } from "@/components/ViewerProvider";
import { titleEn, titleKo } from "@/components/common/titleFonts";
import { PLATFORM_TITLE } from "@/lib/mockData";
import { SiteHeaderMenu } from "@/lib/siteHeader";

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const viewer = useViewer();
  const pathname = usePathname();
  const account = SiteHeaderMenu.account(viewer, pathname);

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-2 px-4 sm:h-16">
          <Link
            href={SiteHeaderMenu.HOME}
            aria-label={`${PLATFORM_TITLE} 메인으로`}
            className={`${titleKo.className} mr-auto whitespace-nowrap text-[19px] leading-none text-night-900 sm:text-[22px]`}
          >
            은혜의 밤,&nbsp;
            <span className={`${titleEn.className} text-[1.4em]`}>
              The line
            </span>
          </Link>

          <Link
            href={SiteHeaderMenu.MEMBERSHIP.href}
            className="whitespace-nowrap rounded-full bg-night-700 px-3.5 py-2 text-[13px] font-semibold text-white shadow-sm transition hover:bg-night-800 sm:px-4 sm:text-sm"
          >
            {SiteHeaderMenu.MEMBERSHIP.label}
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-label="메뉴 열기"
            className="flex h-10 w-10 items-center justify-center rounded-full text-stone-800 transition hover:bg-stone-100"
          >
            <Menu size={24} strokeWidth={1.8} />
          </button>
          <Link
            href={account.href}
            aria-label={account.label}
            className="-mr-2 flex h-10 w-10 items-center justify-center rounded-full text-stone-800 transition hover:bg-stone-100"
          >
            <UserRound size={23} strokeWidth={1.8} />
          </Link>
        </div>
      </header>
      {/* 상단바의 흐림 효과 안에 두면 전체 화면으로 안 펼쳐져서 바깥에 둡니다. */}
      <SiteMenuPanel open={menuOpen} onClose={closeMenu} />
    </>
  );
}
