// 메인 가운데의 "오늘의 메시지" — 가장 최근에 공개된 메시지를 그 이미지로 크게 보여 줍니다.
//   · 카드를 누르면 그 메시지 화면으로
//   · "지금 듣기"를 누르면 그 순간 재생을 시작하고(SharedAudio) 메시지 화면이 이어받음(AutoPlayLink, ?play=1)
//     홈 화면에 추가한 앱에서는 메시지 화면으로만 이동(그 화면의 ▶로 듣기)
// 매일 새 메시지가 올라오면 저절로 바뀝니다.

import Link from "next/link";
import { Play } from "lucide-react";
import { AutoPlayLink } from "@/lib/playback";

export default function TodayMessage({ item, isLoading }) {
  if (!item) {
    return (
      <div className="mx-4 flex aspect-[4/5] items-center justify-center rounded-3xl bg-night-900 text-sm text-white/60 sm:aspect-[16/10]">
        {isLoading ? "오늘의 메시지를 불러오는 중…" : "아직 올라온 메시지가 없습니다."}
      </div>
    );
  }

  return (
    <div
      className="relative isolate mx-4 flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-3xl bg-night-900 bg-cover bg-center p-6 text-white shadow-lg sm:aspect-[16/10] sm:p-8"
      style={item.thumbnailUrl ? { backgroundImage: `url(${item.thumbnailUrl})` } : undefined}
    >
      {/* 글자가 잘 보이도록 아래쪽을 어둡게 */}
      <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
      {/* 카드 전체 — 메시지 화면으로 */}
      <Link href={item.href} aria-label={`오늘의 메시지: ${item.title}`} className="absolute inset-0" />
      <p className="pointer-events-none text-sm font-medium text-white/80">오늘의 메시지</p>
      <h2 className="pointer-events-none mt-2 text-2xl font-bold leading-snug [text-shadow:0_1px_10px_rgb(0_0_0/0.5)] sm:text-3xl">
        {item.title}
      </h2>
      {item.pastorName && <p className="pointer-events-none mt-1 text-sm text-white/70">{item.pastorName}</p>}
      <Link
        href={AutoPlayLink.href(item.href)}
        // 아이폰은 누르는 순간 시작한 재생만 허락해서, 화면을 넘기기 전에 여기서 재생을 시작합니다.
        onClick={() => AutoPlayLink.start(item)}
        className="relative mt-5 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-night-900 transition hover:bg-white"
      >
        <Play size={15} fill="currentColor" aria-hidden />
        지금 듣기
      </Link>
    </div>
  );
}
