import MeditationContents from "@/components/contents/MeditationContents";
import { PageHeader } from "@/components/site/SiteType";
import { ContentMenu } from "@/lib/contentMenu";

export const metadata = { title: ContentMenu.MEDITATION.label };

// 콘텐츠 > 묵상 콘텐츠 — 공개된 콘텐츠 목록(화면은 MeditationContents).
export default function MeditationContentsPage() {
  return (
    <>
      <div className="px-4">
        <PageHeader eyebrow={ContentMenu.MEDITATION.label} lines={["하루의 끝, 말씀으로 쉬어 가요."]} />
      </div>
      <MeditationContents />
    </>
  );
}
