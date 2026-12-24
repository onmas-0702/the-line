import { redirect } from "next/navigation";
import PricingView from "@/components/subscription/PricingView";
import { MembershipRepository } from "@/lib/billing";
import { MyPageMenu } from "@/lib/myPage";
import { MembershipOffer, PlanRepository } from "@/lib/subscription";
import { ServerSupabase, ServerViewer } from "@/lib/supabaseServer";

export const metadata = { title: "멤버십 안내" };

// 플랫폼 유료 구독 안내·신청. 요금제는 DB(plans)에서 읽고, 결제는 PaymentGateway가 맡습니다.
// 연간 회원이 재결제할 수 있는 때(종료일 30일 전부터, lib/yearlyRenewal.js)면 연간만 고르는 재결제 화면이 됩니다.
// 그 밖의 멤버십 회원은 이 화면이 없고 마이 페이지로 보냅니다(결제 직후 완료 화면 /pricing/complete는 그대로).
export default async function PricingPage() {
  const [viewer, { plans }] = await Promise.all([ServerViewer.current(), new PlanRepository().listMembership()]);
  const isMember = MembershipOffer.isMember(viewer);
  if (isMember && !(await canRenew(viewer))) redirect(MyPageMenu.BASE_PATH);
  const offered = isMember ? plans.filter((plan) => plan.isYearly) : plans;
  return <PricingView viewer={viewer.toJSON()} plans={offered.map((plan) => ({ ...plan }))} isRenewal={isMember} />;
}

async function canRenew(viewer) {
  const client = await ServerSupabase.create();
  if (!client) return false;
  const { summary } = await new MembershipRepository({ client, configured: true }).loadMine(viewer.userId);
  return summary.canRenew;
}
