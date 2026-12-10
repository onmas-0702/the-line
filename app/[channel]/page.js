import { redirect } from "next/navigation";
import { AccessPolicy } from "@/lib/access";
import { resolveChannel } from "@/lib/channelLookup";
import { ServerViewer } from "@/lib/supabaseServer";

// 채널 주소(/{채널주소})에는 더 이상 화면이 없습니다 — 운영자는 바로 스튜디오(관리자 모드)로,
// 그 외에는 메인(/)으로 보냅니다. 예전 주소(/{채널}?c={콘텐츠 id})는 그 콘텐츠 화면으로.
export default async function ChannelEntry({ params, searchParams }) {
  const [{ channel: slug }, { c: legacyContentId }] = await Promise.all([params, searchParams]);
  const channel = await resolveChannel(slug);
  if (!channel) redirect("/");
  if (legacyContentId) redirect(channel.contentPath(legacyContentId));
  const viewer = await ServerViewer.current();
  redirect(AccessPolicy.canManageChannel(viewer, channel) ? channel.studioPath() : "/");
}
