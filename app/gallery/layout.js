import PlatformFooter from "@/components/landing/PlatformFooter";

// 이미지 갤러리(/gallery, /gallery/{id}) — 맨 위 주메뉴는 app/layout.js의 SiteHeader(모든 화면 공통).
export default function GalleryLayout({ children }) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-1 flex-col bg-stone-50">
      <main className="flex-1">{children}</main>
      <PlatformFooter />
    </div>
  );
}
