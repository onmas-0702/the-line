// 안내 페이지들(app/(site))의 글자 규칙 — 역할이 같은 글자는 어느 페이지에서나 크기·색·간격이 같습니다.
//   SloganHeader  페이지 맨 위 슬로건(위에서 내려온 선이 글을 지나 아래로 이어짐)
//   SectionTitle  페이지 안 묶음 제목
//   SiteText      제목·목록·본문의 글자 크기와 색
//   PageLink      페이지 맨 아래 이전·다음 페이지로 가는 줄
// 색은 두 가지만 씁니다: 제목·강조는 남색(night-600), 나머지는 회색(stone).
// 크기를 바꿀 때는 여기만 고칩니다. 단위는 rem(휴대폰 글자 크기 설정 대응 — FontScaleGuard).

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const SiteText = Object.freeze({
  slogan: "text-[1.5437rem] font-bold leading-[1.5] tracking-tight sm:text-[2.1375rem]",
  /** 슬로건이 없는 문서 페이지(약관·고객지원)의 제목 */
  pageTitle: "text-[1.425rem] font-bold leading-[1.35] tracking-tight text-night-600 sm:text-[1.6625rem]",
  /** 묶음 제목 */
  sectionTitle: "text-[1.425rem] font-bold leading-snug tracking-tight text-night-600",
  /** 목록의 주인공 글자(세 가지 선의 낱말, 회원 종류) */
  item: "text-[1.1875rem] font-bold leading-snug tracking-tight text-stone-800",
  /** 아이콘 아래 이름(주요사업) */
  iconLabel: "text-[1.0625rem] font-bold leading-snug tracking-tight text-stone-800",
  /** 목록의 큰 숫자 */
  number: "text-[1.9rem] font-light leading-none tabular-nums text-night-500",
  /** 본문 */
  body: "text-[1.1281rem] leading-relaxed text-stone-600",
  /** 카드 안처럼 좁은 곳의 본문 */
  small: "text-[1.0094rem] leading-relaxed text-stone-600",
  /** 이름표 옆의 값(상호·브랜드·도메인) */
  fact: "text-[1.0094rem] font-semibold leading-relaxed text-stone-800",
  /** 목록의 이름표 */
  label: "text-[0.95rem] text-stone-500",
});

const LINE_HEIGHT = { md: "h-12 sm:h-24", sm: "h-10 sm:h-14" };
const SLOGAN_GAP = { md: "my-8 sm:my-10", sm: "my-5 sm:my-7" };

/** slogan: Slogan(lib/slogan.js). size "sm"은 아래 내용이 먼저 보여야 하는 페이지용(선만 짧음). */
export function SloganHeader({ slogan, size = "md" }) {
  const line = <span aria-hidden className={`${LINE_HEIGHT[size]} w-px bg-night-300`} />;
  const dot = <span aria-hidden className="h-2 w-2 rounded-full bg-night-500" />;
  return (
    <header className="flex flex-col items-center px-4 pb-10 text-center sm:pb-14">
      {line}
      {dot}
      <h1 className={`${SLOGAN_GAP[size]} break-keep text-[#8c8580] ${SiteText.slogan}`}>
        {slogan.lines.map((parts, index) => (
          <span key={index} className="block">
            {parts.map(({ text, strong }) => (
              <span key={text} className={strong ? "text-night-600" : undefined}>
                {text}
              </span>
            ))}
          </span>
        ))}
      </h1>
      {dot}
      {line}
    </header>
  );
}

export function SectionTitle({ children, className = "mb-6" }) {
  return <h2 className={`${className} ${SiteText.sectionTitle}`}>{children}</h2>;
}

/** direction: "next" | "prev" */
export function PageLink({ href, title, direction = "next" }) {
  const isNext = direction === "next";
  return (
    <Link href={href} className="flex items-center gap-4 border-y border-stone-200 py-5 transition hover:bg-stone-50">
      {!isNext && <ChevronLeft size={22} className="shrink-0 text-stone-400" aria-hidden />}
      <span className="flex-1">
        <span className={`block ${SiteText.label}`}>{isNext ? "다음" : "이전"}</span>
        <span className={`mt-1 block ${SiteText.item}`}>{title}</span>
      </span>
      {isNext && <ChevronRight size={22} className="shrink-0 text-stone-400" aria-hidden />}
    </Link>
  );
}
