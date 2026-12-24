import FeatureAdminView from "@/components/admin/FeatureAdminView";
import { FeatureAdminService, ServerFeatures } from "@/lib/featuresServer";
import { AdminGuard } from "@/lib/memberAdminServer";

export const metadata = { title: "기능 관리" };

// 관리자 페이지 > 기능 관리 — 기능 켜기·끄기, 메뉴 보이기·숨기기. 스위치 목록은 lib/features.js의 FeatureCatalog.
export default async function AdminFeaturesPage() {
  const [guard, { ok }] = await Promise.all([AdminGuard.check(), ServerFeatures.load()]);
  if (!guard.allowed) return null; // 안내는 layout.js가 보여 줍니다
  return <FeatureAdminView isReady={ok} blockedReasons={FeatureAdminService.blockedReasons()} />;
}
