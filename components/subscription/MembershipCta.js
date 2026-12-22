"use client";

// 멤버십 버튼 자리 — 멤버십 회원이면 가입 버튼(children) 대신 얇은 테두리에 작은 하트 + "멤버십 회원" 표시를
// 보여 줍니다(누르면 마이 페이지). 누가 회원인지는 MembershipOffer.isMember가 정합니다.

import Link from "next/link";
import { Heart } from "lucide-react";
import { useViewer } from "@/components/ViewerProvider";
import { MyPageMenu } from "@/lib/myPage";
import { MembershipOffer } from "@/lib/subscription";

const SIZES = {
  sm: "px-3.5 py-2 text-[0.8125rem] sm:px-4 sm:text-sm",
  md: "px-4 py-2 text-sm",
};

export function MemberBadge({ size = "md", className = "" }) {
  return (
    <Link
      href={MyPageMenu.BASE_PATH}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-stone-200 bg-white font-medium text-stone-800 transition hover:bg-stone-50 ${SIZES[size]} ${className}`}
    >
      <Heart size={size === "sm" ? 13 : 14} strokeWidth={0} className="fill-rose-500" aria-hidden />
      {MembershipOffer.MEMBER_LABEL}
    </Link>
  );
}

export default function MembershipCta({ children, size, className }) {
  const viewer = useViewer();
  return MembershipOffer.isMember(viewer) ? <MemberBadge size={size} className={className} /> : children;
}
