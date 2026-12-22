import { TheLineStore } from "@/lib/aboutTheLine";

export const metadata = { title: TheLineStore.TITLE };

// 참여 > The line 스토어 — 아직 열지 않아 안내만 보여 줍니다(문구는 lib/aboutTheLine.js).
export default function StorePage() {
  return (
    <div className="px-4 pb-6 pt-10">
      <p className="text-[0.6875rem] font-semibold tracking-[0.25em] text-night-500">STORE</p>
      <h1 className="mt-3 text-[1.5rem] font-bold tracking-tight text-stone-900 sm:text-[2rem]">{TheLineStore.TITLE}</h1>
      <div className="mt-8 rounded-3xl bg-stone-100 px-6 py-14 text-center text-[0.9375rem] font-medium text-stone-600">
        {TheLineStore.NOTICE}
      </div>
    </div>
  );
}
