import { NoticeArticle, NoticeUnavailable } from "@/components/community/NoticeBoardView";
import { NoticeBoard } from "@/lib/community";
import { NoticeReader } from "@/lib/noticeReader";

export async function generateMetadata({ params }) {
  const { notice } = await NoticeReader.read((await params).noticeId);
  return { title: notice?.title || NoticeBoard.TITLE };
}

export default async function NoticePage({ params }) {
  const { noticeId } = await params;
  const { ok, notice, newer, older } = await NoticeReader.read(noticeId);
  return notice ? <NoticeArticle notice={notice} newer={newer} older={older} /> : <NoticeUnavailable ok={ok} />;
}
