// 특정 채널에 속하지 않는 플랫폼 공용 화면(로그인·회원가입, 구독 안내, 마이 페이지, 이후
// 채널 개설 신청·운영자 관리)의 레이아웃입니다. 이 폴더 아래의 경로 이름은 채널 주소로 쓸 수
// 없도록 lib/channel.js의 ChannelSlug.RESERVED에 함께 등록해야 합니다.
// 메뉴는 맨 위 주메뉴(app/layout.js의 SiteHeader)만 씁니다 — 아래 메뉴 줄은 없습니다.
export default function PlatformLayout({ children }) {
  return <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">{children}</main>;
}
