import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { AboutTheLine, TheLineManagement } from "@/lib/aboutTheLine";

export const metadata = { title: AboutTheLine.TITLE };

/** 작은 영문 머리표 + 한글 제목. */
function SectionLabel({ tag, title }) {
  return (
    <div className="mb-5">
      <p className="text-[11px] font-semibold tracking-[0.2em] text-night-500">{tag}</p>
      <h2 className="mt-1 text-xl font-bold tracking-tight text-stone-900">{title}</h2>
    </div>
  );
}

// 소개 > THE LINE 소개 — 문구는 lib/aboutTheLine.js에서 고칩니다.
export default function AboutPage() {
  return (
    <div className="space-y-14 px-4 pb-6 pt-6 sm:space-y-16">
      {/* 첫 화면 — 밤 사진 위에 큰 문장 */}
      <section
        className="relative isolate flex min-h-[420px] flex-col justify-end overflow-hidden rounded-[28px] bg-night-900 bg-cover p-7 text-white sm:min-h-[460px] sm:p-10"
        style={{ backgroundImage: `url(${AboutTheLine.HERO_IMAGE})`, backgroundPosition: "center 62%" }}
      >
        <span aria-hidden className="absolute inset-0 -z-10 bg-black/55" />
        <p className="text-[11px] font-semibold tracking-[0.25em] text-white/70">{AboutTheLine.TITLE}</p>
        <h1 className="mt-3 break-keep text-[22px] font-bold leading-[1.4] tracking-tight sm:text-[34px]">
          {AboutTheLine.HERO_LINES.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
      </section>

      {/* 세 가지 선 */}
      <section>
        <SectionLabel tag="THREE LINES" title="The line은" />
        <ul className="divide-y divide-stone-200 border-y border-stone-200">
          {AboutTheLine.LINES.map(({ from, to }, index) => (
            <li key={`${from}-${to}`} className="flex items-center gap-4 py-5">
              <span className="w-6 shrink-0 text-xs font-semibold tabular-nums text-stone-400">0{index + 1}</span>
              <span className="text-lg font-bold text-stone-900">{from}</span>
              <span aria-hidden className="flex flex-1 items-center">
                <span className="h-1.5 w-1.5 rounded-full bg-night-500" />
                <span className="h-px flex-1 bg-night-300" />
                <span className="h-1.5 w-1.5 rounded-full bg-night-500" />
              </span>
              <span className="text-lg font-bold text-stone-900">{to}</span>
              <span className="sr-only">을(를) 잇는 선</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 break-keep text-[15px] text-stone-600">
          하나님과 나를, 말씀과 삶을, 사람과 사람을 잇는 선.
          <br />
          <span className="font-semibold text-stone-900">{AboutTheLine.LINES_CLOSING}</span>
        </p>
      </section>

      {/* 이념 · 목적 */}
      <section className="grid gap-3 sm:grid-cols-2">
        {AboutTheLine.PRINCIPLES.map((item) => (
          <article key={item.title} className="rounded-3xl bg-stone-100 p-6">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-night-500">{item.tag}</p>
            <h2 className="mt-1 text-sm font-semibold text-stone-500">{item.title}</h2>
            <p className="mt-4 break-keep text-[17px] font-semibold leading-relaxed text-stone-900">{item.text}</p>
          </article>
        ))}
      </section>

      {/* 조직 */}
      <section>
        <SectionLabel tag="ORGANIZATION" title="조직" />
        <ol className="relative ml-1.5 border-l border-stone-200">
          {AboutTheLine.ORGANIZATION.map((role, index) => (
            <li key={role} className="relative pb-5 pl-6 last:pb-0">
              <span
                aria-hidden
                className={`absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full ${index === 0 ? "bg-night-600" : "border border-night-300 bg-white"}`}
              />
              <span className={`text-[15px] ${index === 0 ? "font-bold text-stone-900" : "font-medium text-stone-700"}`}>{role}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 기본 정보 */}
      <section>
        <SectionLabel tag="INFORMATION" title="기본 정보" />
        <dl className="divide-y divide-stone-200 border-y border-stone-200">
          {AboutTheLine.FACTS.map((fact) => (
            <div key={fact.label} className="flex items-center justify-between gap-4 py-4">
              <dt className="text-sm text-stone-500">{fact.label}</dt>
              <dd className="text-right text-[15px] font-semibold text-stone-900">
                {fact.href ? (
                  <a href={fact.href} className="inline-flex items-center gap-1 hover:text-night-600">
                    {fact.value}
                    <ArrowUpRight size={15} aria-hidden />
                  </a>
                ) : (
                  fact.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <Link
        href={TheLineManagement.PATH}
        className="flex items-center justify-between rounded-3xl border border-stone-200 px-6 py-5 transition hover:border-stone-300 hover:bg-stone-50"
      >
        <span>
          <span className="block text-[11px] font-semibold tracking-[0.2em] text-night-500">NEXT</span>
          <span className="mt-1 block text-base font-bold text-stone-900">{TheLineManagement.TITLE}</span>
        </span>
        <ChevronRight size={20} className="text-stone-400" aria-hidden />
      </Link>
    </div>
  );
}
