// 안내 페이지들(app/(site))의 글자 규칙 — 역할이 같은 글자는 어느 페이지에서나 크기·간격이 같습니다.
//   PageHeader    페이지 맨 위 제목(작은 머리표 + 큰 문장)
//   SectionHeader 페이지 안 묶음 제목(작은 머리표 + 제목)
//   SiteText      목록·본문 글자 크기
//   PageLink      페이지 맨 아래 이전·다음 페이지로 가는 줄
// 크기를 바꿀 때는 여기만 고칩니다. 단위는 rem(휴대폰 글자 크기 설정 대응 — FontScaleGuard).

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

const EYEBROW = "text-[0.8125rem] font-semibold leading-none tracking-[0.16em] text-night-500";

export const SiteText = Object.freeze({
  /** 페이지 제목 */
  pageTitle: "text-[1.5rem] font-bold leading-[1.35] tracking-tight text-stone-900 sm:text-[1.75rem]",
  /** 묶음 제목 */
  sectionTitle: "text-[1.375rem] font-bold leading-snug tracking-tight text-stone-900",
  /** 목록의 주인공 글자(세 가지 선의 낱말, 주요사업 이름, 회원 종류) */
  item: "text-[1.25rem] font-bold leading-snug tracking-tight text-stone-900",
  /** 강조 문장 */
  lead: "text-[1.1875rem] leading-relaxed text-stone-600",
  /** 본문 */
  body: "text-[1.0625rem] leading-relaxed text-stone-700",
  /** 목록의 이름표 */
  label: "text-base text-stone-500",
});

export function PageHeader({ eyebrow, lines }) {
  return (
    <header className="pb-12 pt-10">
      <p className={EYEBROW}>{eyebrow}</p>
      <h1 className={`mt-2.5 break-keep ${SiteText.pageTitle}`}>
        {lines.map((line) => (
          <span key={line} className="block text-balance">
            {line}
          </span>
        ))}
      </h1>
    </header>
  );
}

export function SectionHeader({ tag, title, className = "mb-5" }) {
  return (
    <div className={className}>
      <p className={EYEBROW}>{tag}</p>
      <h2 className={`mt-2 ${SiteText.sectionTitle}`}>{title}</h2>
    </div>
  );
}

/** direction: "next" | "prev" */
export function PageLink({ href, title, direction = "next" }) {
  const isNext = direction === "next";
  return (
    <Link href={href} className="flex items-center gap-4 border-y border-stone-200 py-5 transition hover:bg-stone-50">
      {!isNext && <ChevronLeft size={22} className="shrink-0 text-stone-400" aria-hidden />}
      <span className="flex-1">
        <span className={`block ${EYEBROW}`}>{isNext ? "NEXT" : "PREV"}</span>
        <span className={`mt-2 block ${SiteText.item}`}>{title}</span>
      </span>
      {isNext && <ChevronRight size={22} className="shrink-0 text-stone-400" aria-hidden />}
    </Link>
  );
}
