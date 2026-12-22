import MeditationContents from "@/components/contents/MeditationContents";
import { SloganHeader } from "@/components/site/SiteType";
import { ContentMenu } from "@/lib/contentMenu";

export const metadata = { title: ContentMenu.MEDITATION.label };

// 콘텐츠 > 묵상 콘텐츠 — 공개된 콘텐츠 목록(화면은 MeditationContents).
export default function MeditationContentsPage() {
  return (
    <>
      <SloganHeader slogan={ContentMenu.SLOGAN} size="sm" />
      <MeditationContents />
    </>
  );
}
