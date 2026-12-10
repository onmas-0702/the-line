"use client";

// 콘텐츠 재생 — 콘텐츠 화면의 큰 재생 버튼이 씁니다. 재생을 시작할 때마다 청취수(서버)와
// "자주 듣는 메신저" 기록(이 브라우저)을 남깁니다. <audio>는 audioProps로 화면에 둡니다.

import { useEffect, useRef, useState } from "react";
import { useChannel } from "@/components/ChannelProvider";
import { ListeningHistory } from "@/lib/feed";
import { HomeScreenApp } from "@/lib/playback";

export function useContentPlayer() {
  const { repos } = useChannel();
  const audioRef = useRef(null);
  const playFrom = useRef(0); // 재생을 요청한 위치 — 여기서 앞으로 나아가야 "재생 중"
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
    playFrom.current = 0;
    el.play().catch(() => {});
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
    if (!el || !item?.previewUrl) return;
    const isSameLoaded = current?.id === item.id && el.src;
    if (!isSameLoaded) return start(item);
    // 홈 화면 앱: 오전 10시 방식 그대로(재생기 상태 그대로 재생/일시정지).
    if (HomeScreenApp.isActive()) {
      if (el.paused) el.play().catch(() => {});
      else el.pause();
      return;
    }
    if (isPlaying) return el.pause();
    // 화면이 ▶이면 언제나 재생. 아이폰 홈 화면 앱에서 저절로 시작한 재생이 소리 없이 걸려 있으면
    // (paused=false인데 진행 안 됨) 한 번 멈췄다가 이 누름으로 다시 시작합니다.
    if (!el.paused) el.pause();
    playFrom.current = el.currentTime;
    el.play().catch(() => {});
  }

  const audioProps = {
    ref: audioRef,
    // 재생 위치가 실제로 앞으로 움직일 때만 재생 중(⏸)으로 표시합니다. 아이폰 홈 화면 앱은 자동 재생을
    // 막아도 "재생 시작" 신호를 보내서, 신호만으로는 ⏸가 되었다가 멈춰 버립니다(그때는 ▶ 그대로).
    // (홈 화면 앱은 오전 10시 방식대로 "재생 시작" 신호에 바로 ⏸)
    onPlay: () => HomeScreenApp.isActive() && setIsPlaying(true),
    onPause: () => setIsPlaying(false),
    onEnded: () => setIsPlaying(false),
    onTimeUpdate: (e) => {
      const el = e.currentTarget;
      setElapsed(el.currentTime);
      if (!el.paused && el.currentTime > playFrom.current + 0.05) setIsPlaying(true);
    },
    onLoadedMetadata: (e) => setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0),
    className: "hidden",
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
