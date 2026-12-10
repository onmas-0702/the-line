"use client";

// 멤버십 버튼 자리 — 멤버십 회원이면 가입 버튼(children) 대신 금색 바탕에 하트 + "멤버십 회원" 표시를
// 보여 줍니다(누르면 마이 페이지). 누가 회원인지는 MembershipOffer.isMember가 정합니다.

import Link from "next/link";
import { Heart } from "lucide-react";
import { useViewer } from "@/components/ViewerProvider";
import { MyPageMenu } from "@/lib/myPage";
import { MembershipOffer } from "@/lib/subscription";

const SIZES = {
  sm: "px-3.5 py-2 text-[13px] sm:px-4 sm:text-sm",
  md: "px-4 py-2 text-sm",
};

export function MemberBadge({ size = "md", className = "" }) {
  return (
    <Link
      href={MyPageMenu.BASE_PATH}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#f7e3a3] via-[#e9c46a] to-[#d4a537] font-semibold text-[#5b3d06] shadow-sm ring-1 ring-[#c99a2e]/40 transition hover:brightness-105 ${SIZES[size]} ${className}`}
    >
      <Heart size={size === "sm" ? 14 : 16} className="fill-[#c0392b] text-[#c0392b]" aria-hidden />
      {MembershipOffer.MEMBER_LABEL}
    </Link>
  );
}

export default function MembershipCta({ children, size, className }) {
  const viewer = useViewer();
  return MembershipOffer.isMember(viewer) ? <MemberBadge size={size} className={className} /> : children;
}
