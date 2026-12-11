import SitePageIntro from "@/components/site/SitePageIntro";
import { AboutTheLine, TheLineManagement } from "@/lib/aboutTheLine";

export const metadata = { title: TheLineManagement.TITLE };

const CARD = "rounded-3xl border border-stone-200 bg-white p-6 shadow-sm";

// 소개 > The line 경영 — 문구는 lib/aboutTheLine.js에서 고칩니다.
export default function ManagementPage() {
  return (
    <>
      <SitePageIntro
        eyebrow={TheLineManagement.TITLE}
        lines={TheLineManagement.INTRO_LINES}
        link={{ href: AboutTheLine.PATH, label: AboutTheLine.TITLE }}
      />

      <div className="space-y-4 px-4">
        <section className={CARD}>
          <h2 className="text-lg font-bold text-stone-900">조직</h2>
          <ol className="mt-4 flex flex-col items-center gap-1.5">
            {TheLineManagement.ORGANIZATION.map((role, index) => (
              <li key={role} className="flex flex-col items-center gap-1.5">
                {index > 0 && <span aria-hidden className="h-3 w-px bg-night-300" />}
                <span className="rounded-full border border-night-200 bg-night-50 px-5 py-2 text-sm font-semibold text-night-800">
                  {role}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className={CARD}>
          <h2 className="text-lg font-bold text-stone-900">주요사업</h2>
          <ul className="mt-4 grid grid-cols-2 gap-2">
            {TheLineManagement.BUSINESSES.map((business) => (
              <li key={business} className="rounded-2xl bg-stone-50 px-4 py-3 text-center text-sm font-medium text-stone-800">
                {business}
              </li>
            ))}
          </ul>
        </section>

        <section className={CARD}>
          <h2 className="text-lg font-bold text-stone-900">도메인</h2>
          <a href={TheLineManagement.DOMAIN} className="mt-2 inline-block text-[15px] text-night-600 underline-offset-2 hover:underline">
            {TheLineManagement.DOMAIN.replace("https://", "")}
          </a>
        </section>
      </div>
    </>
  );
}
