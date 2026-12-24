// 공지사항(/notices) 화면 — 목록(NoticeBoardView)과 본문(NoticeArticle), 볼 수 없을 때(NoticeUnavailable).
// 데이터는 페이지가 lib/community.js의 NoticeRepository로 읽어서 넘깁니다.

import Link from "next/link";
import { ChevronLeft, ChevronRight, Lock, Pin } from "lucide-react";
import { SiteText } from "@/components/site/SiteType";
import { AuthPaths } from "@/lib/auth";
import { NoticeBoard } from "@/lib/community";

const BUTTON = "inline-flex rounded-full border border-stone-300 bg-white px-5 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50";

function AudienceBadge({ notice }) {
  if (!notice.audienceBadge) return null;
  return (
    <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-stone-100 px-1.5 py-0.5 text-[0.6875rem] font-medium text-stone-600">
      <Lock size={10} aria-hidden /> {notice.audienceBadge}
    </span>
  );
}

function NoticeRow({ notice, number }) {
  return (
    <li>
      <Link href={notice.href} className="flex items-center gap-3 px-1 py-4 transition hover:bg-stone-50 sm:px-3">
        <span className="flex w-8 shrink-0 justify-center text-sm tabular-nums text-stone-400">
          {notice.isPinned ? <Pin size={15} className="text-night-600" aria-label="고정 공지" /> : number}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
          <span className="flex min-w-0 flex-1 items-center gap-1.5">
            <span className={`truncate text-[1.0094rem] text-stone-800 ${notice.isPinned ? "font-semibold" : ""}`}>{notice.title}</span>
            <AudienceBadge notice={notice} />
            {notice.isRecent && <span className="shrink-0 text-[0.6875rem] font-bold text-night-500">NEW</span>}
          </span>
          <time className="shrink-0 text-xs tabular-nums text-stone-400 sm:text-sm">{notice.dateLabel}</time>
        </span>
      </Link>
    </li>
  );
}

function Pagination({ board }) {
  if (board.pageCount <= 1) return null;
  const arrow = "flex h-9 w-9 items-center justify-center rounded-full text-stone-500 hover:bg-stone-100";
  return (
    <nav aria-label="쪽 이동" className="mt-8 flex items-center justify-center gap-1">
      {board.page > 1 && (
        <Link href={NoticeBoard.pageHref(board.page - 1)} aria-label="이전 쪽" className={arrow}>
          <ChevronLeft size={18} />
        </Link>
      )}
      {board.pageNumbers.map((page) => (
        <Link
          key={page}
          href={NoticeBoard.pageHref(page)}
          aria-current={page === board.page ? "page" : undefined}
          className={`flex h-9 w-9 items-center justify-center rounded-full text-sm tabular-nums ${
            page === board.page ? "bg-night-500 font-semibold text-white" : "text-stone-600 hover:bg-stone-100"
          }`}
        >
          {page}
        </Link>
      ))}
      {board.page < board.pageCount && (
        <Link href={NoticeBoard.pageHref(board.page + 1)} aria-label="다음 쪽" className={arrow}>
          <ChevronRight size={18} />
        </Link>
      )}
    </nav>
  );
}

export function NoticeBoardView({ result, isSignedIn }) {
  const { board } = result;
  const empty = !result.ok ? "공지사항을 불러오지 못했습니다. 잠시 뒤 다시 열어 주시기 바랍니다." : "등록된 공지사항이 없습니다.";
  return (
    <div className="px-4 pt-10">
      <h1 className={SiteText.pageTitle}>{NoticeBoard.TITLE}</h1>
      <div className="mt-6 border-b border-t-2 border-b-stone-200 border-t-night-600">
        {board.notices.length > 0 ? (
          <ul className="divide-y divide-stone-200">
            {board.notices.map((notice, index) => (
              <NoticeRow key={notice.id} notice={notice} number={board.numberOf(index)} />
            ))}
          </ul>
        ) : (
          <p className="break-keep py-16 text-center text-sm text-stone-500">{empty}</p>
        )}
      </div>
      {!isSignedIn && (
        <p className="mt-4 break-keep text-sm text-stone-500">
          회원 전용 공지는{" "}
          <Link href={AuthPaths.login(NoticeBoard.PATH)} className="font-medium text-night-700 underline underline-offset-2">
            로그인
          </Link>
          하면 볼 수 있습니다.
        </p>
      )}
      <Pagination board={board} />
    </div>
  );
}

function Neighbor({ label, notice }) {
  if (!notice) return null;
  return (
    <Link href={notice.href} className="flex items-center gap-4 px-1 py-3.5 text-sm transition hover:bg-stone-50 sm:px-3">
      <span className="shrink-0 text-stone-400">{label}</span>
      <span className="min-w-0 flex-1 truncate text-stone-700">{notice.title}</span>
    </Link>
  );
}

function BackToList() {
  return (
    <div className="mt-8 text-center">
      <Link href={NoticeBoard.PATH} className={BUTTON}>
        목록
      </Link>
    </div>
  );
}

export function NoticeArticle({ notice, newer, older }) {
  return (
    <div className="px-4 pt-10">
      <p className="text-sm font-semibold text-night-600">{NoticeBoard.TITLE}</p>
      <article className="mt-3 border-t-2 border-night-600">
        <header className="border-b border-stone-200 px-1 py-5 sm:px-3">
          <h1 className={`break-keep [overflow-wrap:anywhere] ${SiteText.item}`}>{notice.title}</h1>
          <p className="mt-2 flex items-center gap-2 text-sm tabular-nums text-stone-400">
            {notice.dateLabel} <AudienceBadge notice={notice} />
          </p>
        </header>
        <p className="min-h-40 whitespace-pre-wrap px-1 py-7 text-[1.0094rem] leading-relaxed text-stone-700 [overflow-wrap:anywhere] sm:px-3">{notice.body}</p>
      </article>
      <nav aria-label="앞뒤 공지" className="divide-y divide-stone-200 border-y border-stone-200 empty:border-b-0">
        <Neighbor label="다음 글" notice={newer} />
        <Neighbor label="이전 글" notice={older} />
      </nav>
      <BackToList />
    </div>
  );
}

/** 지워졌거나 볼 권한이 없는 공지 — 어느 쪽인지는 알려 주지 않습니다(DB가 구분해 주지 않음). */
export function NoticeUnavailable({ ok, isSignedIn, path }) {
  return (
    <div className="px-4 pt-10">
      <h1 className={SiteText.pageTitle}>{NoticeBoard.TITLE}</h1>
      <div className="mt-6 border-b border-t-2 border-b-stone-200 border-t-night-600 py-16 text-center">
        <p className="break-keep text-sm leading-relaxed text-stone-600">
          {ok ? "삭제되었거나 회원 전용인 공지입니다." : "공지를 불러오지 못했습니다. 잠시 뒤 다시 열어 주시기 바랍니다."}
        </p>
        {ok && !isSignedIn && (
          <Link href={AuthPaths.login(path)} className="mt-5 inline-flex rounded-full bg-night-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-night-600">
            로그인하고 보기
          </Link>
        )}
      </div>
      <BackToList />
    </div>
  );
}
