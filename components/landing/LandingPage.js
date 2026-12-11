"use client";

// 더 라인 플랫폼의 대표 페이지(/) — 모바일 우선.
//   1. 상단 주메뉴(app/layout.js의 SiteHeader — 모든 화면 공통)
//   2. 안내 글 + 멤버십 참여하기
//   3. 오늘의 메시지 — 가장 최근에 올라온 메시지를 그 이미지로 크게, 누르면 바로 그 메시지로
//   4. 하단: 회사 정보 · 약관 · 환불정책
// (예전의 최신/많이 들은 목록·배너·갤러리 구역은 서브 메뉴 쪽으로 옮길 예정)

import { useEffect, useMemo, useState } from "react";
import { InstallGuideLink } from "@/components/InstallBanner";
import PlatformFooter from "@/components/landing/PlatformFooter";
import TodayMessage from "@/components/landing/TodayMessage";
import SitePageIntro, { IntroLink } from "@/components/site/SitePageIntro";
import LaunchNoticeCard from "@/components/landing/LaunchNoticeCard";
import { LaunchNotice } from "@/lib/launchNotice";
import { AudioRepository } from "@/lib/audioStorage";
import { Channel, ChannelRepository, ChannelSlug } from "@/lib/channel";
import { ChannelThumbnails, FeedSections } from "@/lib/feed";
import { PublishSchedule } from "@/lib/publishing";
import { AudioMapper } from "@/lib/mappers";
import { SiteSettingsRepository } from "@/lib/siteSettings";
import { initialAudios } from "@/lib/mockData";
import { MembershipOffer } from "@/lib/subscription";
import { isSupabaseConfigured } from "@/lib/supabaseClient";

/** 메인 안내 글 — 줄마다 한 덩어리(휴대폰에서 길면 그 안에서 한 번 더 줄바꿈). */
const INTRO_LINES = ["The line은 하루의 끝에서", "3분의 은혜를 나누어 복음의 생명을 전합니다."];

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
function usePlatformFeed() {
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

  return { audios, isLoading };
}

export default function LandingPage() {
  const { audios, isLoading } = usePlatformFeed();
  const today = new FeedSections(audios).today();

  return (
    <div className="flex min-h-full w-full flex-1 flex-col bg-white">
      <main className="mx-auto w-full max-w-3xl flex-1">
        <SitePageIntro lines={INTRO_LINES}>
          <IntroLink label="멤버십 참여하기" href={MembershipOffer.PATH} className="" />
        </SitePageIntro>

        {LaunchNotice.isActive() ? <LaunchNoticeCard /> : <TodayMessage item={today} isLoading={isLoading} />}
        {/* 홈 화면에 추가 안내 — 휴대폰에서 아직 추가하지 않았을 때만 보입니다(누르면 브라우저별 단계 안내 창). */}
        <div className="mt-6 flex justify-center px-4">
          <InstallGuideLink className="rounded-full border border-night-200 bg-white px-4 py-2 text-sm font-medium text-night-800 shadow-sm transition hover:bg-night-50" />
        </div>
      </main>

      <div className="mx-auto w-full max-w-3xl">
        <PlatformFooter />
      </div>
    </div>
  );
}
