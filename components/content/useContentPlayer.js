"use client";

// 콘텐츠 재생 — 콘텐츠 화면의 큰 재생 버튼이 씁니다. 재생을 시작할 때마다 청취수(서버)와
// "자주 듣는 메신저" 기록(이 브라우저)을 남깁니다. 소리는 화면을 옮겨도 이어지는 하나의 재생기
// (lib/playback.js SharedAudio)로 내서, 메인에서 누르는 순간 시작한 재생도 그대로 이어받습니다.

import { useEffect, useState } from "react";
import { useChannel } from "@/components/ChannelProvider";
import { ListeningHistory } from "@/lib/feed";
import { SharedAudio } from "@/lib/playback";

export function useContentPlayer() {
  const { repos } = useChannel();
  const [current, setCurrent] = useState(null); // 실제로 불러와 재생한 콘텐츠
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);

  // 재생기 소리 상태를 화면에 연결. 화면을 떠나면 멈춥니다.
  useEffect(() => {
    const el = SharedAudio.element();
    if (!el) return undefined;
    SharedAudio.cancelPause();
    const onPlay = () => setIsPlaying(true);
    const onStop = () => setIsPlaying(false);
    const onTime = () => setElapsed(el.currentTime);
    const onMeta = () => setDuration(Number.isFinite(el.duration) ? el.duration : 0);
    const events = [["play", onPlay], ["pause", onStop], ["ended", onStop], ["timeupdate", onTime], ["loadedmetadata", onMeta]];
    for (const [type, fn] of events) el.addEventListener(type, fn);
    return () => {
      for (const [type, fn] of events) el.removeEventListener(type, fn);
      SharedAudio.pauseSoon();
    };
  }, []);

  function record(item) {
    repos.audios.recordPlay(item.id).catch(() => {});
    ListeningHistory.load().record(item);
  }

  function start(item) {
    if (!SharedAudio.play(item)) return;
    setCurrent(item);
    setElapsed(0);
    setDuration(0);
    record(item);
  }

  /** 메인에서 누르는 순간 이미 재생을 시작한 콘텐츠를 이어받습니다. 아니면 지금 재생을 시도합니다. */
  function resume(item) {
    const el = SharedAudio.element();
    if (!el || !item) return;
    if (!SharedAudio.isLoaded(item.id)) return start(item);
    // 화면을 옮기는 사이 멈췄다면 한 번 더 재생을 시도합니다(이미 누르기로 재생을 허락받은 재생기라 됩니다).
    if (el.paused && !el.ended) el.play().catch(() => {});
    setCurrent(item);
    setIsPlaying(!el.paused);
    setElapsed(el.currentTime);
    setDuration(Number.isFinite(el.duration) ? el.duration : 0);
    record(item);
  }

  // 재생 중에는 화면 주사율로 위치를 읽어, 진행바 점이 끊기지 않고 움직이게 합니다.
  useEffect(() => {
    if (!isPlaying) return undefined;
    let raf = 0;
    const tick = () => {
      const el = SharedAudio.element();
      if (el) setElapsed(el.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  /** 지금 불러온 콘텐츠의 seconds 위치로 이동. */
  function seek(seconds) {
    const el = SharedAudio.element();
    if (!el || !current) return;
    el.currentTime = Math.max(0, Math.min(seconds, duration || seconds));
    setElapsed(el.currentTime);
  }

  /** 같은 콘텐츠면 재생/일시정지, 다른 콘텐츠면 처음부터 재생. */
  function toggle(item) {
    const el = SharedAudio.element();
    if (!el || !item?.previewUrl) return;
    const isSameLoaded = current?.id === item.id && SharedAudio.isLoaded(item.id);
    if (!isSameLoaded) return start(item);
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  }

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

  return { current, toggle, resume, seek, stateOf };
}
