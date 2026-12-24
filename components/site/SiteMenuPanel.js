"use client";

// 줄 3개 버튼으로 여는 전체 화면 서브 메뉴 — 더 라인 남색(night-900) 95% 바탕(뒤 메인이 희미하게 비침).
//   맨 위: 멤버십 바로가기 · 닫기(X)
//   그 아래: 제목 + 서브 메뉴 묶음들(lib/siteHeader.js의 SiteHeaderMenu.sections)
// Esc 키나 X로 닫히고, 링크를 누르면 닫힌 뒤 그 화면으로 갑니다.

import Link from "next/link";
import { useEffect } from "react";
import { Sparkles, X } from "lucide-react";
import { useFeatures } from "@/components/FeatureProvider";
import { SiteHeaderMenu } from "@/lib/siteHeader";

export default function SiteMenuPanel({ open, onClose }) {
  const features = useFeatures();
  // 열려 있는 동안 뒤 화면이 스크롤되지 않게, Esc로 닫히게.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label="전체 메뉴" className="fixed inset-0 z-50 overflow-y-auto bg-night-900/95 text-white">
      <div className="mx-auto max-w-3xl px-8 pb-16 pt-8">
        <div className="flex items-center gap-4">
          <Link
            href={SiteHeaderMenu.MEMBERSHIP_SHORTCUT.href}
            onClick={onClose}
            className="relative flex flex-1 items-center justify-center rounded-full border border-white/80 py-3.5 text-[1.0625rem] font-bold transition hover:bg-white/10"
          >
            <Sparkles size={22} strokeWidth={1.8} aria-hidden className="absolute left-5" />
            {SiteHeaderMenu.MEMBERSHIP_SHORTCUT.label}
          </Link>
          <button type="button" onClick={onClose} aria-label="메뉴 닫기" className="flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-white/10">
            <X size={28} strokeWidth={1.8} />
          </button>
        </div>

        <nav aria-label="서브 메뉴" className="mt-10 space-y-10">
          {SiteHeaderMenu.sections(features).map((section) => (
            <section key={section.title}>
              <h2
                className="border-b border-white/80 pb-3 text-[1.375rem] font-bold"
                style={section.titleSize ? { fontSize: section.titleSize } : undefined}
              >
                {section.title}
              </h2>
              <ul className="mt-3.5 space-y-1.5 text-[1.0625rem] text-white/90">
                {section.items.map((item) => (
                  <li key={item.label}>
                    {item.href ? (
                      <Link href={item.href} onClick={onClose} className="block transition hover:text-white">
                        {item.label}
                      </Link>
                    ) : (
                      <span>{item.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      </div>
    </div>
  );
}
