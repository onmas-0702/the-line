"use client";

// 전체 채널의 공개된 콘텐츠 목록 — 메인(오늘의 메시지)과 "묵상 콘텐츠" 화면이 함께 씁니다.

import { useEffect, useMemo, useState } from "react";
import { AudioRepository } from "@/lib/audioStorage";
import { Channel, ChannelRepository, ChannelSlug } from "@/lib/channel";
import { ChannelThumbnails } from "@/lib/feed";
import { PublishSchedule } from "@/lib/publishing";
import { AudioMapper } from "@/lib/mappers";
import { SiteSettingsRepository } from "@/lib/siteSettings";
import { initialAudios } from "@/lib/mockData";
import { isSupabaseConfigured } from "@/lib/supabaseClient";

/** 콘텐츠마다 "눌렀을 때 갈 주소"와 카드 표지 이미지를 붙입니다. 채널을 알 수 없으면
 *  (채널 구조 적용 전, 샘플 데이터) 지금 유일한 제작 채널인 기본 채널로 보냅니다. */
function withHref(audios, slugMap = new Map(), thumbnails = new ChannelThumbnails()) {
  return audios.map((a) => ({
    ...a,
    href: Channel.contentHref(slugMap.get(a.channelId) || ChannelSlug.DEFAULT, a.id),
    thumbnailUrl: thumbnails.forItem(a),
  }));
}

/** 전체 채널의 나눔 — 채널 구분 없는 저장소로 불러오고, Supabase가 없으면 샘플 데이터. */
export function usePlatformFeed() {
  const repository = useMemo(() => new AudioRepository(), []);
  const [audios, setAudios] = useState(isSupabaseConfigured ? [] : withHref(initialAudios));
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    Promise.all([
      repository.list(),
      new ChannelRepository().slugMap(),
      new SiteSettingsRepository().listAll(),
    ]).then(([result, channels, settings]) => {
      if (cancelled) return;
      const thumbnails = new ChannelThumbnails(settings.rows);
      setAudios(
        result.ok
          ? // 운영자에게는 예약 중인 콘텐츠도 내려오지만, 메인 화면에는 공개된 것만.
            withHref(result.rows.map(AudioMapper.fromRow).filter((a) => PublishSchedule.isLive(a)), channels.map, thumbnails)
          : withHref(initialAudios)
      );
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [repository]);

  /** 바로 듣기를 누른 콘텐츠의 청취수를 화면에서 먼저 1 올립니다(저장은 repository.recordPlay). */
  function bumpPlays(id) {
    setAudios((prev) => prev.map((a) => (a.id === id ? { ...a, plays: (a.plays || 0) + 1 } : a)));
  }

  return { audios, isLoading, repository, bumpPlays };
}
