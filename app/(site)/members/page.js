import Link from "next/link";
import { Check } from "lucide-react";
import SitePageIntro from "@/components/site/SitePageIntro";
import MembershipCta from "@/components/subscription/MembershipCta";
import { MemberGuide } from "@/lib/memberGuide";
import { PlanRepository } from "@/lib/subscription";

export const metadata = { title: MemberGuide.TITLE };

// 회원 안내(서브 메뉴 "참여 > 회원") — 무료회원 · 멤버십 회원 · 후원회원(준비 중).
// 가격은 요금제 화면과 같은 DB(plans)에서 읽습니다.
export default async function MembersPage() {
  const { plans } = await new PlanRepository().listMembership();
  const types = MemberGuide.types(plans);

  return (
    <>
      <SitePageIntro eyebrow="회원" lines={["말씀과 함께하는 하루,", "나에게 맞는 방법으로 함께해요."]} />

      <div className="space-y-4 px-4">
        {types.map((type) => (
          <MemberTypeCard key={type.key} type={type} />
        ))}
      </div>
    </>
  );
}

const CARD = "block rounded-3xl border border-stone-200 bg-white p-6 shadow-sm";
const BUTTON = "mt-5 inline-flex rounded-full bg-night-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-night-600";

/** 회원 종류 카드 하나. cardLink면 카드 전체가 버튼(무료회원 → 회원 가입). */
function MemberTypeCard({ type }) {
  const body = (
    <>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-bold text-stone-900">{type.name}</h2>
        <p className="shrink-0 text-sm font-semibold text-night-500">{type.price}</p>
      </div>
      <p className="mt-2 break-keep text-sm leading-relaxed text-stone-600">{type.summary}</p>
      {type.features.length > 0 && (
        <ul className="mt-4 space-y-2">
          {type.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm text-stone-700">
              <Check size={16} className="mt-0.5 shrink-0 text-night-500" aria-hidden />
              {feature}
            </li>
          ))}
        </ul>
      )}
    </>
  );

  if (type.cardLink && type.action) {
    return (
      <Link href={type.action.href} className={`${CARD} transition hover:border-night-300 hover:shadow-md`}>
        {body}
        <span className={BUTTON}>{type.action.label}</span>
      </Link>
    );
  }

  const button = type.action && (
    <Link href={type.action.href} className={BUTTON}>
      {type.action.label}
    </Link>
  );
  return (
    <section className={CARD}>
      {body}
      {type.action?.membership ? (
        <MembershipCta className="mt-5">{button}</MembershipCta>
      ) : (
        button
      )}
    </section>
  );
}
