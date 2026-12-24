import { NoticeBoardView } from "@/components/community/NoticeBoardView";
import { NoticeBoard } from "@/lib/community";
import { NoticeReader } from "@/lib/noticeReader";

export const metadata = { title: NoticeBoard.TITLE };

// 소식 > 공지사항 — 누구나 볼 수 있는 일반 공지 목록. 회원 전용 공지는 마이 페이지에만 나옵니다.
export default async function NoticesPage({ searchParams }) {
  const page = NoticeBoard.parsePage((await searchParams).page);
  return <NoticeBoardView result={await NoticeReader.page(page)} />;
}
