"use client";

// 콘텐츠 재생 — 콘텐츠 화면의 큰 재생 버튼이 씁니다. 재생을 시작할 때마다 청취수(서버)와
// "자주 듣는 메신저" 기록(이 브라우저)을 남깁니다. <audio>는 audioProps로 화면에 둡니다.

import { useEffect, useRef, useState } from "react";
import { useChannel } from "@/components/ChannelProvider";
import { ListeningHistory } from "@/lib/feed";
import { PlaybackLog } from "@/lib/playback";

export function useContentPlayer() {
  const { repos } = useChannel();
  const audioRef = useRef(null);
  const [current, setCurrent] = useState(null); // 실제로 불러와 재생한 콘텐츠
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);

  function start(item) {
    const el = audioRef.current;
    if (!el || !item?.previewUrl) return;
    el.pause();
    el.src = item.previewUrl;
    el.currentTime = 0;
    PlaybackLog.add(`start ${PlaybackLog.describe(el)}`);
    el.play()
      .then(() => PlaybackLog.add("play 성공"))
      .catch((e) => PlaybackLog.add(`play 실패 ${e?.name}: ${e?.message}`));
    setCurrent(item);
    setElapsed(0);
    setDuration(0);
    repos.audios.recordPlay(item.id).catch(() => {});
    ListeningHistory.load().record(item);
  }

  // 재생 중에는 화면 주사율로 위치를 읽어, 진행바 점이 끊기지 않고 움직이게 합니다.
  useEffect(() => {
    if (!isPlaying) return undefined;
    let raf = 0;
    const tick = () => {
      const el = audioRef.current;
      if (el) setElapsed(el.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  /** 지금 불러온 콘텐츠의 seconds 위치로 이동. */
  function seek(seconds) {
    const el = audioRef.current;
    if (!el || !current) return;
    el.currentTime = Math.max(0, Math.min(seconds, duration || seconds));
    setElapsed(el.currentTime);
  }

  /** 같은 콘텐츠면 재생/일시정지, 다른 콘텐츠면 처음부터 재생. */
  function toggle(item) {
    const el = audioRef.current;
    PlaybackLog.add(`▶ 누름 url=${item?.previewUrl ? "있음" : "없음"} ${PlaybackLog.describe(el)}`);
    if (!el || !item?.previewUrl) return;
    const isSameLoaded = current?.id === item.id && el.src;
    if (!isSameLoaded) return start(item);
    if (el.paused) el.play().catch((e) => PlaybackLog.add(`play 실패 ${e?.name}: ${e?.message}`));
    else el.pause();
  }

  const audioProps = {
    ref: audioRef,
    onPlay: () => setIsPlaying(true),
    onPause: () => setIsPlaying(false),
    onEnded: () => setIsPlaying(false),
    onTimeUpdate: (e) => setElapsed(e.currentTarget.currentTime),
    onError: (e) => PlaybackLog.add(`error ${PlaybackLog.describe(e.currentTarget)}`),
    onStalled: (e) => PlaybackLog.add(`stalled ${PlaybackLog.describe(e.currentTarget)}`),
    onWaiting: (e) => PlaybackLog.add(`waiting ${PlaybackLog.describe(e.currentTarget)}`),
    onLoadedMetadata: (e) => setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0),
    // display:none이면 아이폰 홈 화면 앱이 일시정지 뒤 재생기를 쉬게 만들 수 있어, 자리는 남기고 보이지만 않게 둡니다.
    className: "pointer-events-none fixed left-0 top-0 h-px w-px opacity-0",
    playsInline: true,
    preload: "metadata",
  };

  /** item이 지금 불러와진 콘텐츠일 때의 재생 상태. */
  function stateOf(item) {
    const isLoaded = Boolean(item) && current?.id === item.id;
    return {
      isPlaying: isLoaded && isPlaying,
      isLoaded,
      elapsed: isLoaded ? elapsed : 0,
      duration: isLoaded ? duration : 0,
      remaining: isLoaded && duration ? Math.max(0, duration - elapsed) : null,
    };
  }

  return { current, toggle, seek, stateOf, audioProps };
}
