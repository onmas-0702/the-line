import Link from "next/link";
import { Check } from "lucide-react";
import { SiteText, SloganHeader } from "@/components/site/SiteType";
import MembershipCta from "@/components/subscription/MembershipCta";
import { MemberGuide } from "@/lib/memberGuide";
import { ServerViewer } from "@/lib/supabaseServer";

export const metadata = { title: MemberGuide.TITLE };

// 회원 안내(서브 메뉴 "참여 > 회원 안내") — 후원회원 · 멤버십 회원 · 일반회원. 문구는 lib/memberGuide.js.
export default async function MembersPage() {
  const types = MemberGuide.typesFor(await ServerViewer.current());

  return (
    <>
      <SloganHeader slogan={MemberGuide.SLOGAN} size="sm" />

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

/** 회원 종류 카드 하나. cardLink면 카드 전체가 버튼(일반회원 → 회원 가입). */
function MemberTypeCard({ type }) {
  const body = (
    <>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className={SiteText.item}>{type.name}</h2>
        {type.price && <p className="shrink-0 text-[0.95rem] font-semibold text-night-500">{type.price}</p>}
      </div>
      <p className={`mt-2 break-keep ${SiteText.small}`}>{type.summary}</p>
      {type.features.length > 0 && (
        <ul className="mt-4 space-y-2">
          {type.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 break-keep text-[0.95rem] text-stone-700">
              <Check size={16} className="mt-1 shrink-0 text-night-500" aria-hidden />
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
