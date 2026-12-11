import { redirect } from "next/navigation";
import PlatformFooter from "@/components/landing/PlatformFooter";
import { AccessPolicy } from "@/lib/access";
import { ChannelSlug } from "@/lib/channel";
import { resolveChannel } from "@/lib/channelLookup";
import { ServerViewer } from "@/lib/supabaseServer";

// 이미지 갤러리(/gallery, /gallery/{id}) — 관리자 전용입니다. 갤러리를 관리할 수 있는 운영자
// (AccessPolicy.canManageGallery)가 아니면 메인(/)으로 보냅니다.
// 맨 위 주메뉴는 app/layout.js의 SiteHeader(모든 화면 공통).
export default async function GalleryLayout({ children }) {
  const [channel, viewer] = await Promise.all([resolveChannel(ChannelSlug.DEFAULT), ServerViewer.current()]);
  if (!AccessPolicy.canManageGallery(viewer, channel)) redirect("/");

  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-1 flex-col bg-stone-50">
      <main className="flex-1">{children}</main>
      <PlatformFooter />
    </div>
  );
}
