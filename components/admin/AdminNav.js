"use client";

// 관리자 페이지 위쪽 메뉴 — 새 관리 화면은 MENU에 더합니다.

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = Object.freeze([
  { href: "/admin", label: "회원 관리" },
  { href: "/admin/features", label: "기능 관리" },
]);

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="관리자 메뉴" className="flex gap-1">
      {MENU.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${active ? "bg-night-700 text-white" : "text-stone-600 hover:bg-stone-100"}`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
