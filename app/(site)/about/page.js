import { ArrowUpRight } from "lucide-react";
import { PageHeader, PageLink, SectionHeader, SiteText } from "@/components/site/SiteType";
import { AboutTheLine, TheLineManagement } from "@/lib/aboutTheLine";

export const metadata = { title: AboutTheLine.TITLE };

// 소개 > THE LINE 소개 — 문구는 lib/aboutTheLine.js, 글자 크기는 components/site/SiteType.js에서 고칩니다.
export default function AboutPage() {
  return (
    <div className="px-4 pb-6">
      <PageHeader eyebrow={AboutTheLine.TITLE} lines={AboutTheLine.HERO_LINES} />

      <div className="space-y-16">
        {/* 세 가지 선 — 낱말 칸의 너비를 고정해 선의 시작과 끝이 세로로 맞습니다. */}
        <section>
          <SectionHeader tag="THREE LINES" title="THE LINE은" />
          <ul className="divide-y divide-stone-200 border-y border-stone-200">
            {AboutTheLine.LINES.map(({ from, to }, index) => (
              <li key={`${from}-${to}`} className="grid grid-cols-[1.5rem_3.75rem_1fr_2.5rem] items-center gap-x-3 py-5 sm:gap-x-4">
                <span className="text-sm font-semibold tabular-nums text-stone-400">0{index + 1}</span>
                <span className={SiteText.item}>{from}</span>
                <span aria-hidden className="flex items-center">
                  <span className="h-1.5 w-1.5 rounded-full bg-night-500" />
                  <span className="h-px flex-1 bg-night-300" />
                  <span className="h-1.5 w-1.5 rounded-full bg-night-500" />
                </span>
                <span className={SiteText.item}>{to}</span>
                <span className="sr-only">을(를) 잇는 선</span>
              </li>
            ))}
          </ul>
          <p className={`mt-6 text-balance break-keep ${SiteText.lead}`}>
            {AboutTheLine.LINES_SUMMARY}
            <span className="block font-bold text-stone-900">{AboutTheLine.LINES_CLOSING}</span>
          </p>
        </section>

        {/* 이념 · 목적 */}
        <section className="grid gap-3 sm:grid-cols-2">
          {AboutTheLine.PRINCIPLES.map((item) => (
            <article key={item.title} className="rounded-3xl bg-stone-100 p-6">
              <SectionHeader tag={item.tag} title={item.title} className="mb-3" />
              <p className={`break-keep ${SiteText.body}`}>{item.text}</p>
            </article>
          ))}
        </section>

        {/* 기본 정보 */}
        <section>
          <SectionHeader tag="INFORMATION" title="기본 정보" />
          <dl className="divide-y divide-stone-200 border-y border-stone-200">
            {AboutTheLine.FACTS.map((fact) => (
              <div key={fact.label} className="flex items-center justify-between gap-4 py-4">
                <dt className={SiteText.label}>{fact.label}</dt>
                <dd className={`text-right font-semibold ${SiteText.body}`}>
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
