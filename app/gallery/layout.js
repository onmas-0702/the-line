import { redirect } from "next/navigation";
import PlatformFooter from "@/components/landing/PlatformFooter";
import { AccessPolicy } from "@/lib/access";
import { ChannelSlug } from "@/lib/channel";
import { resolveChannel } from "@/lib/channelLookup";
import { ServerFeatures } from "@/lib/featuresServer";
import { ServerViewer } from "@/lib/supabaseServer";

// 이미지 갤러리(/gallery, /gallery/{id}) — 평소에는 관리자 전용이고, 관리자 페이지 > 기능 관리에서
// 공개하면 누구나 볼 수 있습니다(AccessPolicy.canViewGallery). 볼 수 없으면 메인(/)으로 보냅니다.
// 맨 위 주메뉴는 app/layout.js의 SiteHeader(모든 화면 공통).
export default async function GalleryLayout({ children }) {
  const [channel, viewer, features] = await Promise.all([resolveChannel(ChannelSlug.DEFAULT), ServerViewer.current(), ServerFeatures.current()]);
  if (!AccessPolicy.canViewGallery(viewer, channel, features)) redirect("/");

  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-1 flex-col bg-stone-50">
      <main className="flex-1">{children}</main>
      <PlatformFooter />
    </div>
  );
}
