// 메인 페이지와 같은 모양의 머리글 — 가운데 굵은 문장(줄마다 한 덩어리) + 아래 작은 링크(선택).
// 메인(components/landing/LandingPage.js)이 씁니다. 서브 메뉴 페이지의 제목은 components/site/SiteType.js의 SloganHeader.

import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function SitePageIntro({ eyebrow, lines, link, children }) {
  return (
    <section className="px-6 py-12 text-center sm:py-16">
      {eyebrow && <p className="mb-3 text-sm font-semibold text-night-500">{eyebrow}</p>}
      <h1 className="break-keep text-balance text-[1.3125rem] font-bold leading-snug tracking-tight text-stone-900 sm:text-[1.75rem]">
        {lines.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </h1>
      {link && <IntroLink {...link} />}
      {children && <div className="mt-4">{children}</div>}
    </section>
  );
}

/** 머리글 아래 작은 링크("멤버십 참여하기 >"). */
export function IntroLink({ href, label, className = "mt-4" }) {
  return (
    <Link href={href} className={`${className} inline-flex items-center gap-0.5 text-sm text-stone-700 transition hover:text-stone-900`}>
      {label}
      <ChevronRight size={16} aria-hidden />
    </Link>
  );
}
