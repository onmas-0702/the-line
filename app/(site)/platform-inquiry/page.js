import { Mail, Phone } from "lucide-react";
import { SiteText, SloganHeader } from "@/components/site/SiteType";
import { PlatformInquiry } from "@/lib/support";

export const metadata = { title: PlatformInquiry.TITLE };

const CONTACTS = [
  { icon: Mail, label: "이메일", value: PlatformInquiry.EMAIL, href: PlatformInquiry.mailto },
  { icon: Phone, label: "전화번호", value: PlatformInquiry.PHONE, note: PlatformInquiry.MANAGER, href: PlatformInquiry.tel },
];

// 소식 > 플랫폼 제작 문의 — 문구와 연락처는 lib/support.js의 PlatformInquiry.
export default function PlatformInquiryPage() {
  return (
    <div className="pb-6">
      <SloganHeader slogan={PlatformInquiry.SLOGAN} size="sm" />
      <p className={`break-keep px-4 text-center ${SiteText.body}`}>{PlatformInquiry.GUIDE}</p>
      <ul className="mx-4 mt-8 divide-y divide-stone-200 border-y border-stone-200">
        {CONTACTS.map(({ icon: Icon, label, value, note, href }) => (
          <li key={label}>
            <a href={href} className="flex items-center gap-3 py-5 pl-1 transition hover:bg-stone-50 sm:px-3">
              <Icon size={20} className="shrink-0 text-night-500" aria-hidden />
              <span className={`w-16 shrink-0 ${SiteText.label}`}>{label}</span>
              <span className={`flex min-w-0 flex-wrap items-baseline gap-x-1 [overflow-wrap:anywhere] ${SiteText.fact}`}>
                {value}
                {note && <span className="whitespace-nowrap text-[0.8125rem] font-normal tracking-tight text-stone-500">{note}</span>}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
