"use client";

// 재생 진단 표시 — 콘텐츠 주소에 ?debug=1을 붙였을 때만 화면 아래에 보입니다(lib/playback.js PlaybackLog).

import { useEffect, useState } from "react";
import { PlaybackLog } from "@/lib/playback";

export default function PlaybackLogPanel() {
  const [lines, setLines] = useState([]);
  useEffect(() => {
    PlaybackLog.add(`화면 열림 ${navigator.userAgent.slice(0, 90)}`);
    return PlaybackLog.subscribe(setLines);
  }, []);
  return (
    <pre className="fixed inset-x-2 bottom-2 z-50 max-h-[45vh] overflow-auto whitespace-pre-wrap break-all rounded-xl bg-black/85 p-3 text-[11px] leading-snug text-lime-300">
      {lines.join("\n") || "기록 없음"}
    </pre>
  );
}
