import PlatformFooter from "@/components/landing/PlatformFooter";

// 서브 메뉴(줄 3개)에서 여는 안내 페이지들의 틀 — 메인 페이지와 같은 모양입니다.
//   맨 위 주메뉴(app/layout.js의 SiteHeader, 모든 화면 공통) → 가운데 내용 → 아래 회사 정보.
// 이 폴더 아래 주소(예: /members)는 채널 주소로 쓸 수 없게 lib/channel.js의 ChannelSlug.RESERVED에 넣습니다.
export default function SitePagesLayout({ children }) {
  return (
    <div className="flex flex-1 flex-col bg-white">
      <main className="mx-auto w-full max-w-3xl flex-1 pb-12">{children}</main>
      <div className="mx-auto w-full max-w-3xl">
        <PlatformFooter />
      </div>
    </div>
  );
}
