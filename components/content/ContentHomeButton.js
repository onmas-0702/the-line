"use client";

// 배경이미지가 깔린 콘텐츠 화면의 아래 가운데 "메인으로"(집 모양) 버튼.
// 콘텐츠 화면(app/[channel]/content/[contentId]/page.js)이 직접 그립니다 — 공개 목록에 없는 비공개 콘텐츠를
// 링크로 열었을 때도 똑같이 나와야 하기 때문입니다. 재생 중 화면을 안 만지면 숨습니다(data-idle-hide).

import Link from "next/link";
import { useEffect, useState } from "react";
import { Home } from "lucide-react";

export default function ContentHomeButton() {
  return (
    <nav data-bottom-nav data-idle-hide className="fixed inset-x-0 bottom-0 z-10">
      <div className="mx-auto flex max-w-3xl items-center justify-center px-4 pb-4">
        <HomeButton />
      </div>
    </nav>
  );
}

const HINT_MS = 3500; // 콘텐츠 화면을 연 직후 말풍선을 잠깐 보여 주는 시간

/** "메인으로" 버튼 — 집 모양 아이콘을 동그랗게 보여 주고(누르면 메인 페이지로),
 *  위에 무슨 버튼인지 알려 주는 말풍선을 띄웁니다. 말풍선은 화면을 연 직후 잠깐
 *  나타났다 사라지고(휴대폰), 넓은 화면에서는 마우스를 올리거나 키보드로 고르면 다시 보입니다. */
function HomeButton() {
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
