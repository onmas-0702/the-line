import { ArrowUpRight } from "lucide-react";
import { PageLink, SectionTitle, SiteText, SloganHeader } from "@/components/site/SiteType";
import { AboutTheLine, TheLineManagement } from "@/lib/aboutTheLine";

export const metadata = { title: AboutTheLine.TITLE };

// 소개 > THE LINE 소개 — 문구는 lib/aboutTheLine.js, 글자 크기는 components/site/SiteType.js에서 고칩니다.
export default function AboutPage() {
  return (
    <div className="pb-6">
      <SloganHeader slogan={AboutTheLine.SLOGAN} />

      <div className="space-y-20 px-4">
        {/* 세 가지 선 — 낱말 칸의 너비를 고정해 선의 시작과 끝이 세로로 맞습니다. */}
        <section>
          <SectionTitle>THE LINE은</SectionTitle>
          <ul className="space-y-7">
            {AboutTheLine.LINES.map(({ from, to }, index) => (
              <li key={`${from}-${to}`} className="grid grid-cols-[2.75rem_4rem_1fr_2.75rem] items-center gap-x-3">
                <span className={SiteText.number}>0{index + 1}</span>
                <span className={SiteText.item}>{from}</span>
                <span aria-hidden className="h-px bg-night-300" />
                <span className={SiteText.item}>{to}</span>
                <span className="sr-only">을(를) 잇는 선</span>
              </li>
            ))}
          </ul>
          <p className={`mt-9 text-balance break-keep ${SiteText.body}`}>
            {AboutTheLine.LINES_SUMMARY}
            <span className="block font-bold text-stone-800">{AboutTheLine.LINES_CLOSING}</span>
          </p>
        </section>

        {/* 이념 · 목적 */}
        <section className="grid gap-12 sm:grid-cols-2">
          {AboutTheLine.PRINCIPLES.map((item) => (
            <article key={item.title}>
              <SectionTitle className="mb-3">{item.title}</SectionTitle>
              <p className={`break-keep ${SiteText.body}`}>{item.text}</p>
            </article>
          ))}
        </section>

        {/* 기본 정보 */}
        <section>
          <SectionTitle>기본 정보</SectionTitle>
          <dl className="divide-y divide-stone-200 border-y border-stone-200">
            {AboutTheLine.FACTS.map((fact) => (
              <div key={fact.label} className="flex items-center justify-between gap-4 py-4">
                <dt className={SiteText.label}>{fact.label}</dt>
                <dd className={`text-right ${SiteText.fact}`}>
                  {fact.href ? (
                    <a href={fact.href} className="inline-flex items-center gap-1 hover:text-night-600">
                      {fact.value}
                      <ArrowUpRight size={17} aria-hidden />
                    </a>
                  ) : (
                    fact.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <PageLink href={TheLineManagement.PATH} title={TheLineManagement.TITLE} />
      </div>
    </div>
  );
}
