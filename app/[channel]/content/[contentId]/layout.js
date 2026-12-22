import { SharePreview } from "@/lib/sharePreview";

// 콘텐츠 화면을 카카오톡 등에 공유했을 때의 제목·설명·그림(그림은 share-image/[version]/route.js가 만듦).
// 링크로 여는 것과 같은 규칙으로 읽어서 비공개 콘텐츠도 그 콘텐츠의 미리보기가 나옵니다(예약 시각 전은 사이트 기본).
export async function generateMetadata({ params }) {
  const { channel, contentId } = await params;
  const content = await SharePreview.loadContent(contentId);
  if (!content) return {};
  return SharePreview.forContent({ ...content, path: `/${channel}/content/${contentId}` });
}

export default function ContentLayout({ children }) {
  return children;
}
