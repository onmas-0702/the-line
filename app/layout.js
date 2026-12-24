import "./globals.css";
import { NavigationTracker } from "@/components/common/BackButton";
import TouchFeedbackEnabler from "@/components/common/TouchFeedback";
import FeatureProvider from "@/components/FeatureProvider";
import InstallBanner from "@/components/InstallBanner";
import SiteHeader from "@/components/site/SiteHeader";
import SharedAudioElement from "@/components/common/SharedAudioElement";
import AppBadgeReset from "@/components/notifications/AppBadgeReset";
import DispatchTick from "@/components/notifications/DispatchTick";
import PushPrompt from "@/components/notifications/PushPrompt";
import ViewerProvider from "@/components/ViewerProvider";
import { ServerFeatures } from "@/lib/featuresServer";
import { FontScaleGuard } from "@/lib/fontScale";
import { PLATFORM_NAME } from "@/lib/mockData";
import { SharePreview } from "@/lib/sharePreview";
import { ServerViewer } from "@/lib/supabaseServer";
import { WebAppBrand } from "@/lib/webApp";

// 플랫폼 전체의 뼈대만 둡니다. 맨 위 주메뉴(SiteHeader)는 모든 화면에 고정으로 붙습니다.
// 채널별 화면(내비게이션·스토어)은 app/[channel]/layout.js,
// 로그인 등 플랫폼 공용 화면은 app/(platform)/layout.js에 있습니다.
// 웹앱 설정(app/manifest.js + public의 고정 아이콘, lib/webApp.js) 덕분에 휴대폰에서 "홈 화면에
// 추가"한 뒤 아이콘으로 열면 주소창 없이 플랫폼 화면만 꽉 차게 보입니다.
export const metadata = {
  title: PLATFORM_NAME,
  description: WebAppBrand.DESCRIPTION,
  applicationName: WebAppBrand.SHORT_NAME,
  icons: WebAppBrand.metadataIcons(),
  appleWebApp: {
    capable: true,
    title: WebAppBrand.SHORT_NAME,
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
  // 카카오톡 등에 링크를 보낼 때 보이는 그림·제목·설명(lib/sharePreview.js)
  ...SharePreview.base(),
};

export const viewport = {
  themeColor: WebAppBrand.THEME_COLOR,
};

export default async function RootLayout({ children }) {
  // 로그인한 사람(Viewer)과 기능 설정(FeatureSettings)을 서버에서 한 번 읽어 모든 화면에 나눠줍니다.
  const [viewer, features] = await Promise.all([ServerViewer.current(), ServerFeatures.current()]);
  return (
    // suppressHydrationWarning: 아래 스크립트가 화면이 그려지기 전에 html의 글자 크기를 바꿀 수 있습니다.
    <html lang="ko" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: FontScaleGuard.script() }} />
      </head>
      <body className="min-h-full flex flex-col bg-stone-50 text-stone-800">
        <ViewerProvider viewer={viewer.toJSON()}>
          <FeatureProvider features={features.toJSON()}>
            <SiteHeader />
            {children}
            <PushPrompt />
          </FeatureProvider>
        </ViewerProvider>
        <NavigationTracker />
        <TouchFeedbackEnabler />
        <SharedAudioElement />
        <InstallBanner />
        <DispatchTick />
        <AppBadgeReset />
      </body>
    </html>
  );
}
