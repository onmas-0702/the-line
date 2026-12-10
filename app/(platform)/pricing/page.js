import { redirect } from "next/navigation";
import PricingView from "@/components/subscription/PricingView";
import { MyPageMenu } from "@/lib/myPage";
import { MembershipOffer, PlanRepository } from "@/lib/subscription";
import { ServerViewer } from "@/lib/supabaseServer";

export const metadata = { title: "멤버십 안내" };

// 플랫폼 유료 구독 안내·신청. 요금제는 DB(plans)에서 읽고, 결제는 PaymentGateway가 맡습니다.
// 이미 멤버십 회원이면 이 화면은 없고 마이 페이지로 보냅니다(결제 직후 완료 화면 /pricing/complete는 그대로).
export default async function PricingPage() {
  const [viewer, { plans }] = await Promise.all([ServerViewer.current(), new PlanRepository().listMembership()]);
  if (MembershipOffer.isMember(viewer)) redirect(MyPageMenu.BASE_PATH);
  return <PricingView viewer={viewer.toJSON()} plans={plans.map((plan) => ({ ...plan }))} />;
}
