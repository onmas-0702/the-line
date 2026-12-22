// 시작 전 안내 카드 — 오늘의 메시지 카드와 같은 크기에 안내 이미지를 꽉 채우고, 가운데에 문구를 둡니다.
// 언제까지 보일지는 lib/launchNotice.js의 LaunchNotice가 정합니다.

import { LaunchNotice } from "@/lib/launchNotice";

export default function LaunchNoticeCard() {
  return (
    <div
      className="relative isolate mx-4 flex aspect-[4/5] items-center justify-center overflow-hidden rounded-3xl bg-night-900 bg-cover p-6 text-white shadow-lg sm:aspect-[16/10]"
      style={{ backgroundImage: `url(${LaunchNotice.IMAGE})`, backgroundPosition: LaunchNotice.IMAGE_FOCUS }}
    >
      {/* 글자가 잘 보이도록 살짝 어둡게 */}
      <span aria-hidden className="absolute inset-0 -z-10 bg-black/35" />
      <p className="text-center text-[1.375rem] font-semibold tracking-tight [text-shadow:0_1px_12px_rgb(0_0_0/0.55)] sm:text-[1.75rem]">
        {LaunchNotice.MESSAGE}
      </p>
    </div>
  );
}
