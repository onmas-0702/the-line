"use client";

// 더 라인 플랫폼의 대표 페이지(/) — 모바일 우선.
//   1. 상단 주메뉴(app/layout.js의 SiteHeader — 모든 화면 공통)
//   2. 안내 글 + 멤버십 참여하기
//   3. 오늘의 메시지 — 가장 최근에 공개된 메시지를 그 이미지로 크게, 누르면 바로 그 메시지로
//      (공개된 콘텐츠가 하나도 없으면 시작 전 안내 카드 — LaunchNotice)
//   4. 하단: 회사 정보 · 약관 · 환불정책
//   + 관리자가 올린 팝업 공지(NoticePopup — 관리자 모드의 공지 탭)
// 최신/많이 들은 목록은 메뉴 "콘텐츠 > 묵상 콘텐츠"(/contents)로 옮겼습니다.

import { InstallGuideLink } from "@/components/InstallBanner";
import PlatformFooter from "@/components/landing/PlatformFooter";
import TodayMessage from "@/components/landing/TodayMessage";
import SitePageIntro, { IntroLink } from "@/components/site/SitePageIntro";
import LaunchNoticeCard from "@/components/landing/LaunchNoticeCard";
import NoticePopupDialog from "@/components/community/NoticePopupDialog";
import { LaunchNotice } from "@/lib/launchNotice";
import { FeedSections } from "@/lib/feed";
import { usePlatformFeed } from "@/components/landing/usePlatformFeed";
import { MembershipOffer } from "@/lib/subscription";

/** 메인 안내 글 — 줄마다 한 덩어리(휴대폰에서 길면 그 안에서 한 번 더 줄바꿈). */
const INTRO_LINES = ["THE LINE은 하루의 끝에서", "3분의 은혜를 나누어 복음의 생명을 전합니다."];

/** popup: 띄울 팝업 공지 { id, title, body } | null (서버가 읽어서 넘김) */
export default function LandingPage({ popup = null }) {
  const { audios, isLoading } = usePlatformFeed();
  const today = new FeedSections(audios).today();

  return (
    <div className="flex min-h-full w-full flex-1 flex-col bg-white">
      <main className="mx-auto w-full max-w-3xl flex-1">
        <SitePageIntro lines={INTRO_LINES}>
          <IntroLink label="멤버십 참여하기" href={MembershipOffer.PATH} className="" />
        </SitePageIntro>

        {LaunchNotice.isActive({ isLoading, hasContent: Boolean(today) }) ? (
          <LaunchNoticeCard />
        ) : (
          <TodayMessage item={today} isLoading={isLoading} />
        )}
        {/* 홈 화면에 추가 안내 — 휴대폰에서 아직 추가하지 않았을 때만 보입니다(누르면 브라우저별 단계 안내 창). */}
        <div className="mt-6 flex justify-center px-4">
          <InstallGuideLink className="rounded-full border border-night-200 bg-white px-4 py-2 text-sm font-medium text-night-800 shadow-sm transition hover:bg-night-50" />
        </div>
      </main>

      <div className="mx-auto w-full max-w-3xl">
        <PlatformFooter />
      </div>
      {popup && <NoticePopupDialog key={popup.id} popup={popup} />}
    </div>
  );
}
