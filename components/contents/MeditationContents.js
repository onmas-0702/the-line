"use client";

// 묵상 콘텐츠(/contents) — 공개된 콘텐츠를 예전 메인처럼 썸네일 줄(FeedRow)로 보여 줍니다.
//   · 최신 콘텐츠: 공개된 전부(옆으로 넘겨 보기)
//   · 많이 들은 콘텐츠: 상위 ContentMenu.POPULAR_COUNT개(순위 표시)
// 썸네일을 누르면 그 콘텐츠 화면으로, 썸네일 위 ▶는 이동 없이 그 자리에서 바로 들려줍니다.

import { useEffect, useRef, useState } from "react";
import FeedRow from "@/components/landing/FeedRow";
import { usePlatformFeed } from "@/components/landing/usePlatformFeed";
import { ContentMenu } from "@/lib/contentMenu";
import { FeedSections, ListeningHistory } from "@/lib/feed";
import { ListeningMeter } from "@/lib/listeningMeter";

export default function MeditationContents() {
  const { audios, isLoading, repository, bumpPlays } = usePlatformFeed();
  const [playingId, setPlayingId] = useState(null);
  const audioRef = useRef(null);
  const meterRef = useRef(null); // 들은 시간을 재는 측정기(관리자 모드의 통계)

  useEffect(() => () => meterRef.current?.stop(), []);

  // 하나의 오디오 엘리먼트를 다시 씁니다. 재생 중인 걸 다시 누르면 정지, 다른 걸 누르면 그걸로 바꿔
  // 처음부터 재생하고, 그때 청취수(기기마다 한 번)와 들은 기록을 남깁니다.
  function togglePlay(item) {
    const el = audioRef.current;
    if (!item?.previewUrl || !el) return;
    if (playingId === item.id) {
      el.pause();
      setPlayingId(null);
      return;
    }
    meterRef.current?.stop();
    el.pause();
    el.src = item.previewUrl;
    el.currentTime = 0;
    el.play().catch(() => {});
    setPlayingId(item.id);
    meterRef.current = ListeningMeter.follow(el, item);

    repository
      .recordPlay(item.id)
      .then((result) => result.counted && bumpPlays(item.id))
      .catch(() => {});
    ListeningHistory.load().record(item);
  }

  const sections = new FeedSections(audios);
  const rowProps = { playingId, onTogglePlay: togglePlay };

  return (
    <>
      <p className="px-4 text-sm text-stone-500">{isLoading ? "콘텐츠를 불러오는 중…" : "옆으로 넘겨서 더 보기"}</p>
      <FeedRow title="최신 콘텐츠" items={sections.latest(audios.length)} emptyText="아직 공개된 콘텐츠가 없습니다." {...rowProps} />
      <FeedRow
        title="많이 들은 콘텐츠"
        items={sections.popular(ContentMenu.POPULAR_COUNT)}
        ranked
        emptyText="아직 공개된 콘텐츠가 없습니다."
        {...rowProps}
      />
      <audio ref={audioRef} onEnded={() => setPlayingId(null)} className="hidden" />
    </>
  );
}
