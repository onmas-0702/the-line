import Image from "next/image";
import { titleEn, titleKo } from "@/components/common/titleFonts";

// 정식 로고 — 앱 아이콘(잠든 반달, public/brand/app-icon.png). 상단 메뉴줄 등 작은 자리에 씁니다.
export function BrandIcon({ size = 32, className = "" }) {
  return (
    <Image
      src="/brand/app-icon.png"
      alt=""
      width={size}
      height={size}
      className={`shrink-0 rounded-[28%] ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

// 메인 화면 제목과 같은 글꼴의 "은혜의 밤, The line" 글자.
export function BrandWordmark({ className = "" }) {
  return (
    <span className={`${titleKo.className} inline-flex items-center whitespace-nowrap leading-none ${className}`}>
      은혜의 밤,&nbsp;<span className={`${titleEn.className} text-[1.5em]`}>The line</span>
    </span>
  );
}

// 대표 그림 — 링크 미리보기 썸네일과 같은 그림(lib/sharePreview.js의 DEFAULT_IMAGE). 로그인 화면 머리 등에.
// (lib/sharePreview.js는 서버 전용 모듈을 불러와서 여기서는 경로만 따로 둡니다.)
export function BrandThumbnail({ sizes = "100vw", className = "" }) {
  return (
    <Image
      src="/brand/og-default.jpg"
      alt="은혜의 밤, The line"
      width={1200}
      height={630}
      priority
      sizes={sizes}
      className={`h-auto w-full ${className}`}
    />
  );
}
