import { SiteText, SloganHeader } from "@/components/site/SiteType";
import { TheLineStore } from "@/lib/aboutTheLine";

export const metadata = { title: TheLineStore.TITLE };

// 참여 > THE LINE 스토어 — 아직 열지 않아 안내만 보여 줍니다(문구는 lib/aboutTheLine.js).
export default function StorePage() {
  return (
    <div className="pb-6">
      <SloganHeader slogan={TheLineStore.SLOGAN} size="sm" />
      <p className={`px-4 pb-14 text-center ${SiteText.body}`}>{TheLineStore.NOTICE}</p>
    </div>
  );
}
