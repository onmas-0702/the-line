import SitePageIntro from "@/components/site/SitePageIntro";
import { AboutTheLine, TheLineManagement } from "@/lib/aboutTheLine";

export const metadata = { title: AboutTheLine.TITLE };

// 소개 > The line 보기 — 문구는 lib/aboutTheLine.js에서 고칩니다.
export default function AboutPage() {
  return (
    <>
      <SitePageIntro
        eyebrow={AboutTheLine.TITLE}
        lines={AboutTheLine.INTRO_LINES}
        link={{ href: TheLineManagement.PATH, label: TheLineManagement.TITLE }}
      />

      <div className="space-y-4 px-4">
        <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-stone-900">The line은</h2>
          <ul className="mt-4 space-y-3">
            {AboutTheLine.LINES.map((line) => (
              <li key={line} className="flex items-center gap-3 text-[16px] font-semibold text-stone-800">
                <span aria-hidden className="h-px w-6 shrink-0 bg-night-400" />
                {line}
              </li>
            ))}
          </ul>
          <p className="mt-5 break-keep text-[15px] font-medium text-night-700">{AboutTheLine.LINES_CLOSING}</p>
        </section>

        {AboutTheLine.PRINCIPLES.map((item) => (
          <section key={item.title} className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-night-500">{item.title}</h2>
            <p className="mt-2 break-keep text-[17px] font-semibold leading-relaxed text-stone-900">{item.text}</p>
          </section>
        ))}
      </div>
    </>
  );
}
