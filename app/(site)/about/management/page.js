import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { AboutTheLine, TheLineManagement } from "@/lib/aboutTheLine";

export const metadata = { title: TheLineManagement.TITLE };

// 소개 > THE LINE 운영 — 문구는 lib/aboutTheLine.js에서 고칩니다(디자인은 THE LINE 소개와 같은 결).
export default function ManagementPage() {
  return (
    <div className="space-y-14 px-4 pb-6 pt-10 sm:space-y-16">
      <header>
        <p className="text-[0.6875rem] font-semibold tracking-[0.25em] text-night-500">{TheLineManagement.TITLE}</p>
        <h1 className="mt-3 break-keep text-[1.5rem] font-bold leading-[1.4] tracking-tight text-stone-900 sm:text-[2rem]">
          {TheLineManagement.PRINCIPLE}
        </h1>
      </header>

      <section>
        <div className="mb-5">
          <p className="text-[0.6875rem] font-semibold tracking-[0.2em] text-night-500">BUSINESS</p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-stone-900">주요사업</h2>
        </div>
        <ul className="grid grid-cols-2 gap-3">
          {TheLineManagement.BUSINESSES.map((business, index) => (
            <li key={business} className="flex aspect-[5/4] flex-col justify-between rounded-3xl bg-stone-100 p-5">
              <span className="text-xs font-semibold tabular-nums text-stone-400">0{index + 1}</span>
              <span className="break-keep text-[1rem] font-bold leading-snug text-stone-900">{business}</span>
            </li>
          ))}
        </ul>
      </section>

      <Link
        href={AboutTheLine.PATH}
        className="flex items-center gap-3 rounded-3xl border border-stone-200 px-6 py-5 transition hover:border-stone-300 hover:bg-stone-50"
      >
        <ChevronLeft size={20} className="text-stone-400" aria-hidden />
        <span>
          <span className="block text-[0.6875rem] font-semibold tracking-[0.2em] text-night-500">PREV</span>
          <span className="mt-1 block text-base font-bold text-stone-900">{AboutTheLine.TITLE}</span>
        </span>
      </Link>
    </div>
  );
}
