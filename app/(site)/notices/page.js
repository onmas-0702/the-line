import { NoticeBoardView } from "@/components/community/NoticeBoardView";
import { NoticeBoard } from "@/lib/community";
import { NoticeReader } from "@/lib/noticeReader";
import { ServerViewer } from "@/lib/supabaseServer";

export const metadata = { title: NoticeBoard.TITLE };

// 소식 > 공지사항 — 누구나 볼 수 있는 목록. 회원 전용 공지는 볼 수 있는 사람에게만 나옵니다.
export default async function NoticesPage({ searchParams }) {
  const page = NoticeBoard.parsePage((await searchParams).page);
  const [result, viewer] = await Promise.all([NoticeReader.page(page), ServerViewer.current()]);
  return <NoticeBoardView result={result} isSignedIn={viewer.isSignedIn} />;
}
