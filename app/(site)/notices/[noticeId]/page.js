import { NoticeArticle, NoticeUnavailable } from "@/components/community/NoticeBoardView";
import { NoticeBoard } from "@/lib/community";
import { NoticeReader } from "@/lib/noticeReader";
import { ServerViewer } from "@/lib/supabaseServer";

export async function generateMetadata({ params }) {
  const { notice } = await NoticeReader.read((await params).noticeId);
  return { title: notice?.title || NoticeBoard.TITLE };
}

export default async function NoticePage({ params }) {
  const { noticeId } = await params;
  const { ok, notice, newer, older } = await NoticeReader.read(noticeId);
  if (notice) return <NoticeArticle notice={notice} newer={newer} older={older} />;
  const viewer = await ServerViewer.current();
  return <NoticeUnavailable ok={ok} isSignedIn={viewer.isSignedIn} path={`${NoticeBoard.PATH}/${noticeId}`} />;
}
