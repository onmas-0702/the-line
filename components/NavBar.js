"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Home } from "lucide-react";
import { useChannel } from "@/components/ChannelProvider";
import { useAppStore } from "@/lib/store";

// 채널 화면의 아래쪽 메뉴 — 맨 위 주메뉴는 모든 화면 공통(app/layout.js의 SiteHeader)이고,
// 여기서는 배경이미지가 깔린 콘텐츠 화면에만 아래 가운데 "메인으로"(집 모양) 버튼 하나를 둡니다.

export default function NavBar() {
  const pathname = usePathname();
  const { channel } = useChannel();
  // 아래쪽 메뉴는 배경이미지가 깔린 콘텐츠 화면의 "메인으로" 버튼 하나만 남깁니다
  // (스튜디오·그 밖의 채널 화면은 맨 위 주메뉴만).
  const isImmersive = useIsImmersiveContent(pathname);
  return isImmersive ? <ImmersiveNav channel={channel} /> : null;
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
