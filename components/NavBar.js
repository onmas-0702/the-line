"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Home, Mic } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { useChannel } from "@/components/ChannelProvider";
import { useAppStore } from "@/lib/store";

// 채널 안의 메뉴 — 실제 주소는 채널마다 /{채널주소}/… 로 붙습니다. 스튜디오 메뉴는
// 누구에게나 보이고, 들어가면 스튜디오 레이아웃이 로그인·운영자 여부를 확인합니다
// (로그인 안 했으면 로그인 화면 → 로그인 뒤 스튜디오로 돌아옴).
// 맨 위 주메뉴는 모든 화면 공통(app/layout.js의 SiteHeader)이라, 여기서는 아래쪽 메뉴만 둡니다.
// 콘텐츠 화면(배경이미지가 깔리는 곳)은 아래 가운데 홈 버튼 하나, 그 외 화면은 흰색 아이콘 줄.
const channelLinks = [
  { sub: "", label: "홈", icon: Home },
  { sub: "studio", label: "스튜디오", icon: Mic },
];

export default function NavBar() {
  const pathname = usePathname();
  const { channel } = useChannel();
  const links = channelLinks.map((link) => ({ ...link, href: channel.path(link.sub) }));

  const isImmersive = useIsImmersiveContent(pathname);
  if (isImmersive) {
    return <ImmersiveNav channel={channel} />;
  }
  // 채널 메인·스튜디오는 위 메뉴줄 없이, 메뉴는 아래 아이콘 줄로(메인은 대표이미지가 맨 위를 꽉 채움).
  if (channel.isHomePath(pathname) || channel.isStudioPath(pathname)) {
    return <ChannelHomeNav channel={channel} pathname={pathname} />;
  }

  return (
    <>
      <nav data-bottom-nav className="fixed inset-x-0 bottom-0 z-10 border-t border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-stretch justify-around px-2 py-1.5">
          {links.map((link) => {
            const active = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-medium transition ${
                  active ? "text-night-700" : "text-stone-500"
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.4 : 2} />
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}

/** 지금 화면이 배경이미지가 깔린 콘텐츠 화면인지. */
function useIsImmersiveContent(pathname) {
  const { channel } = useChannel();
  const { audios, artwork } = useAppStore();
  if (!channel.isContentPath(pathname)) return false;
  const contentId = decodeURIComponent(pathname.split("/").pop());
  const item = audios.find((a) => a.id === contentId);
  return Boolean(item && artwork.thumbnailFor(item));
}


function ImmersiveNav({ channel }) {
  return (
    <>
      {/* 아래 가운데에는 채널로 돌아가는 버튼 하나만 둡니다(스튜디오 마이크 버튼은 콘텐츠 화면에서 뺌).
          콘텐츠 화면에는 위쪽 채널 버튼이 없어서, 넓은 화면(웹)에서도 보여 줍니다. */}
      <nav data-bottom-nav data-idle-hide className="fixed inset-x-0 bottom-0 z-10">
        <div className="mx-auto flex max-w-3xl items-center justify-center px-4 pb-4">
          <ChannelHomeButton channel={channel} />
        </div>
      </nav>
    </>
  );
}

/** 채널 메인·스튜디오 아래의 아이콘 줄(components/BottomNav.js). */
function ChannelHomeNav({ channel, pathname }) {
  return <BottomNav homeHref={channel.path()} studioHref={channel.studioPath()} pathname={pathname} />;
}

const HINT_MS = 3500; // 콘텐츠 화면을 연 직후 말풍선을 잠깐 보여 주는 시간

/** 콘텐츠 화면 아래 가운데의 "채널 홈" 버튼 — 집 모양 아이콘을 동그랗게 보여 주고(누르면 메인 페이지로),
 *  위에 무슨 버튼인지 알려 주는 말풍선을 띄웁니다. 말풍선은 화면을 연 직후 잠깐
 *  나타났다 사라지고(휴대폰), 넓은 화면에서는 마우스를 올리거나 키보드로 고르면 다시 보입니다. */
function ChannelHomeButton({ channel }) {
  const [isHinting, setIsHinting] = useState(true);
  const label = "메인으로";

  useEffect(() => {
    const timer = setTimeout(() => setIsHinting(false), HINT_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="group relative">
      <span
        role="tooltip"
        className={`pointer-events-none absolute bottom-full left-1/2 mb-2.5 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#f3d9a8]/90 px-3 py-1 text-xs font-medium text-[#17204a] shadow-[0_0_14px_rgb(255_180_100/0.35)] backdrop-blur-sm transition duration-300 group-hover:opacity-100 group-focus-within:opacity-100 ${
          isHinting ? "opacity-100" : "opacity-0"
        }`}
      >
        메인으로
        {/* 말풍선 꼬리 */}
        <span className="absolute left-1/2 top-full -translate-x-1/2 border-x-[6px] border-t-[6px] border-x-transparent border-t-[#f3d9a8]/90" />
      </span>
      <Link
        href="/"
        aria-label={label}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/40 backdrop-blur-sm transition"
      >
        <Home size={20} strokeWidth={2.2} aria-hidden />
      </Link>
    </div>
  );
}
