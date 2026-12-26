"use client";

// 메인 페이지의 시범운영 안내 팝업 — 언제·무엇을 보여 줄지는 lib/trialNotice.js의 TrialNotice가 정합니다.

import { useEffect, useRef, useState } from "react";
import { TrialNotice } from "@/lib/trialNotice";

export default function TrialNoticePopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [hideForever, setHideForever] = useState(false);
  const closeRef = useRef(null);

  // 저장된 선택은 화면을 그린 뒤에만 읽을 수 있어서, 첫 렌더 직후에 판단합니다.
  useEffect(() => {
    const timer = setTimeout(() => setIsOpen(TrialNotice.shouldShow()), 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isOpen) closeRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  if (!isOpen) return null;

  function close() {
    if (hideForever) TrialNotice.hideForever();
    setIsOpen(false);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="trial-notice-title"
      onKeyDown={(e) => e.key === "Escape" && close()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6"
    >
      <div className="w-full max-w-xs rounded-2xl bg-white px-5 pb-5 pt-7 text-center shadow-lg">
        <h2 id="trial-notice-title" className="text-lg font-semibold text-night-900">
          {TrialNotice.TITLE}
        </h2>
        <div className="mt-3 space-y-1 break-keep text-sm leading-relaxed text-stone-600">
          {TrialNotice.LINES.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          className="mt-6 w-full rounded-xl bg-night-700 py-3 text-sm font-semibold text-white transition hover:bg-night-800"
        >
          {TrialNotice.CLOSE_LABEL}
        </button>
        <label className="mt-3 inline-flex cursor-pointer items-center gap-2 px-2 py-1 text-xs text-stone-500">
          <input type="checkbox" checked={hideForever} onChange={(e) => setHideForever(e.target.checked)} className="accent-night-700" />
          {TrialNotice.HIDE_LABEL}
        </label>
      </div>
    </div>
  );
}
