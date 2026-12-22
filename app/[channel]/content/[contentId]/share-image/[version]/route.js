import { SharePreview } from "@/lib/sharePreview";

// 콘텐츠 공유 미리보기 그림 — 배경이미지(webp)를 카카오톡이 읽을 수 있는 JPG 1200×630으로.
// 주소의 version(예: 3fa9c1d2e4b5.jpg)은 표지가 바뀌면 달라지는 표시입니다(SharePreview.imagePath).
// 카카오톡이 그림을 "그림 주소"별로 저장하므로, 주소가 같으면 예전 그림이 계속 나옵니다.
export async function GET(_request, { params }) {
  const { contentId } = await params;
  const content = await SharePreview.loadContent(contentId);
  const { bytes, isFallback } = await SharePreview.contentImage(content?.imageUrl);
  if (!bytes) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(bytes, {
    headers: {
      "Content-Type": "image/jpeg",
      // 표지를 못 읽어 사이트 그림으로 대신한 때는 저장하지 않게 합니다(다음에 다시 시도).
      "Cache-Control": isFallback ? "no-store" : "public, max-age=3600, s-maxage=3600",
    },
  });
}
