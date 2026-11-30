"use client";

// 아래 아이콘 줄 — 홈(채널) · 스튜디오 · 마이 페이지 · 로그아웃(로그인 안 했으면 로그인). 넓은 화면에서도 보입니다.
// 채널 메인·스튜디오(components/NavBar.js)와 마이 페이지(플랫폼 레이아웃)가 함께 씁니다.
// 지금은 채널이 하나라서 "홈"이 곧 그 채널 페이지입니다.

import Link from "next/link";
import { Home, LogIn, LogOut, Mic, UserRound } from "lucide-react";
import { useViewer } from "@/components/ViewerProvider";
import { AuthPaths } from "@/lib/auth";
import { MyPageMenu } from "@/lib/myPage";

const ITEM_CLASS = "flex flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-medium transition";

function itemClass(active) {
  return `${ITEM_CLASS} ${active ? "text-night-700" : "text-stone-500 hover:text-stone-700"}`;
}

export default function BottomNav({ homeHref, studioHref, pathname }) {
  const viewer = useViewer();
  const within = (base) => pathname === base || pathname.startsWith(`${base}/`);
  const items = [
    { href: homeHref, label: "홈", icon: Home, active: pathname.replace(/\/+$/, "") === homeHref },
    { href: studioHref, label: "스튜디오", icon: Mic, active: within(studioHref) },
    { href: MyPageMenu.BASE_PATH, label: "마이페이지", icon: UserRound, active: within(MyPageMenu.BASE_PATH) },
  ];
  return (
    <nav data-bottom-nav className="fixed inset-x-0 bottom-0 z-10 border-t border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-stretch justify-around px-2 py-1.5">
        {items.map(({ href, label, icon: Icon, active }) => (
          <Link key={label} href={href} aria-current={active ? "page" : undefined} className={itemClass(active)}>
            <Icon size={20} strokeWidth={active ? 2.4 : 2} />
            {label}
          </Link>
        ))}
        {viewer?.isSignedIn ? (
          // 로그아웃은 POST로만(app/(platform)/logout). 자주 누르는 줄이라 한 번 더 묻습니다.
          <form
            action={AuthPaths.LOGOUT}
            method="post"
            className="flex flex-1"
            onSubmit={(e) => {
              if (!window.confirm("로그아웃할까요?")) e.preventDefault();
            }}
          >
            <button type="submit" className={itemClass(false)}>
              <LogOut size={20} strokeWidth={2} />
              로그아웃
            </button>
          </form>
        ) : (
          <Link href={AuthPaths.login(pathname)} className={itemClass(false)}>
            <LogIn size={20} strokeWidth={2} />
            로그인
          </Link>
        )}
      </div>
    </nav>
  );
}
