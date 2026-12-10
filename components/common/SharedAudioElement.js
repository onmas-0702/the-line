"use client";

// 사이트 전체에 하나뿐인 숨은 재생기 — 루트 레이아웃(app/layout.js)에 그려 두어 화면을 옮겨도 그대로
// 남습니다. 메인의 "지금 듣기"와 콘텐츠 화면이 함께 씁니다(lib/playback.js SharedAudio).

import { SharedAudio } from "@/lib/playback";

export default function SharedAudioElement() {
  return <audio ref={(el) => SharedAudio.attach(el)} className="hidden" />;
}
