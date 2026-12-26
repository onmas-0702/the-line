"use client";

// 콘텐츠 재생 — 콘텐츠 화면의 큰 재생 버튼이 씁니다. 재생을 시작할 때 청취수(서버, 기기마다 한 번)와
// "자주 듣는 메신저" 기록(이 브라우저)을 남깁니다. <audio>는 audioProps로 화면에 둡니다(▶는 늘 이것으로).
// 메인의 오늘의 메시지로 들어오면(autoPlay) 메인에서 누르는 순간 시작한 재생(SharedAudio)을 이어받고,
// 몇 초 안에 소리가 실제로 나아가지 않으면 멈추고 ▶를 보여 줍니다(아이폰에서 막혔을 때).

import { useEffect, useRef, useState } from "react";
import { useChannel } from "@/components/ChannelProvider";
import { ListeningHistory } from "@/lib/feed";
import { ListeningMeter } from "@/lib/listeningMeter";
import { SharedAudio } from "@/lib/playback";

const AUTOPLAY_CHECK_MS = 5000;

export function useContentPlayer() {
  const { repos } = useChannel();
  const audioRef = useRef(null);
  const meterRef = useRef(null); // 들은 시간을 재는 측정기(관리자 모드의 통계)
  const [current, setCurrent] = useState(null); // 실제로 불러와 재생한 콘텐츠
  const [handoff, setHandoff] = useState(false); // 메인에서 시작한 재생을 이어받는 중
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);

  const activeElement = () => (handoff ? SharedAudio.element() : audioRef.current);

  /** 재생을 시작한 재생기 el을 따라가며 청취수·들은 기록·들은 시간을 남깁니다. */
  function record(item, el) {
    meterRef.current = ListeningMeter.follow(el, item);
    repos.audios.recordPlay(item.id).catch(() => {});
    ListeningHistory.load().record(item);
  }

  /** 소리가 실제로 나아가는지 잠시 뒤 확인 — 아니면 멈추고 ▶를 보여 줍니다. */
  function verifySoon(getEl, onFail) {
    setTimeout(() => {
      const el = getEl();
      if (el && (el.error || el.currentTime < 0.3)) onFail(el);
    }, AUTOPLAY_CHECK_MS);
  }

  function start(item) {
    const el = audioRef.current;
    if (!el || !item?.previewUrl) return;
    if (handoff) {
      SharedAudio.stop();
      setHandoff(false);
    }
    meterRef.current?.stop();
    el.pause();
    el.src = item.previewUrl;
    el.currentTime = 0;
    el.play().catch(() => {});
    setCurrent(item);
    setElapsed(0);
    setDuration(0);
    record(item, el);
  }

  /** 메인의 "지금 듣기"로 들어왔을 때. */
  function autoPlay(item) {
    if (!item?.previewUrl) return;
    if (SharedAudio.isActiveFor(item.id)) {
      const el = SharedAudio.element();
      setHandoff(true);
      setCurrent(item);
      setIsPlaying(true);
      setElapsed(el.currentTime);
      setDuration(Number.isFinite(el.duration) ? el.duration : 0);
      record(item, el);
      verifySoon(SharedAudio.element, () => {
        SharedAudio.stop();
        setHandoff(false);
        setCurrent(null);
        setIsPlaying(false);
      });
      return;
    }
    start(item);
    verifySoon(
      () => audioRef.current,
      (el) => {
        el.pause();
        setCurrent(null);
      }
    );
  }

  // 이어받은 재생기의 소리 상태를 화면에 연결. 화면을 떠나면 멈춥니다.
  useEffect(() => {
    if (!handoff) return undefined;
    const el = SharedAudio.element();
    if (!el) return undefined;
    const onPlay = () => setIsPlaying(true);
    const onStop = () => setIsPlaying(false);
    const onTime = () => setElapsed(el.currentTime);
    const onMeta = () => setDuration(Number.isFinite(el.duration) ? el.duration : 0);
    const events = [["play", onPlay], ["pause", onStop], ["ended", onStop], ["timeupdate", onTime], ["loadedmetadata", onMeta], ["durationchange", onMeta]];
    for (const [type, fn] of events) el.addEventListener(type, fn);
    return () => {
      for (const [type, fn] of events) el.removeEventListener(type, fn);
    };
  }, [handoff]);

  useEffect(
    () => () => {
      meterRef.current?.stop();
      SharedAudio.stop();
    },
    []
  );

  // 재생 중에는 화면 주사율로 위치를 읽어, 진행바 점이 끊기지 않고 움직이게 합니다.
  useEffect(() => {
    if (!isPlaying) return undefined;
    let raf = 0;
    const tick = () => {
      const el = handoff ? SharedAudio.element() : audioRef.current;
      if (el) setElapsed(el.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, handoff]);

  /** 지금 불러온 콘텐츠의 seconds 위치로 이동. */
  function seek(seconds) {
    const el = activeElement();
    if (!el || !current) return;
    el.currentTime = Math.max(0, Math.min(seconds, duration || seconds));
    setElapsed(el.currentTime);
  }

  /** 같은 콘텐츠면 재생/일시정지, 다른 콘텐츠면 처음부터 재생. */
  function toggle(item) {
    const el = activeElement();
    if (!el || !item?.previewUrl) return;
    const isSameLoaded = current?.id === item.id && el.src;
    if (!isSameLoaded) return start(item);
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  }

  const audioProps = {
    ref: audioRef,
    onPlay: () => !handoff && setIsPlaying(true),
    onPause: () => !handoff && setIsPlaying(false),
    onEnded: () => !handoff && setIsPlaying(false),
    onTimeUpdate: (e) => !handoff && setElapsed(e.currentTarget.currentTime),
    onLoadedMetadata: (e) => !handoff && setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0),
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

  return { current, toggle, autoPlay, seek, stateOf, audioProps };
}
