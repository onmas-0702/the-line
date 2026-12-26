"use client";

// 메인 페이지의 팝업 공지 — 무엇을 띄울지는 서버(NoticeReader.popup)가, 숨김 기억은 NoticePopup이 맡습니다.
//   NoticePopupCard — 팝업의 흰 카드 안쪽(제목·내용). 공지 작성 화면의 미리보기도 똑같이 씁니다.

import { useEffect, useMemo, useRef, useState } from "react";
import { NoticePopup } from "@/lib/community";

export function NoticePopupCard({ title, body, titleId, children }) {
  return (
    <div className="w-full max-w-xs rounded-2xl bg-white px-5 pb-5 pt-7 text-center shadow-lg">
      <h2 id={titleId} className="break-keep text-lg font-semibold text-night-900">
        {title}
      </h2>
      <p className="mt-3 whitespace-pre-line break-keep text-sm leading-7 text-stone-600 [overflow-wrap:anywhere]">{body}</p>
      {children}
    </div>
  );
}

export default function NoticePopupDialog({ popup: data }) {
  const popup = useMemo(() => new NoticePopup(data), [data]);
  const [isOpen, setIsOpen] = useState(false);
  const [hideForever, setHideForever] = useState(false);
  const closeRef = useRef(null);

  // 저장된 선택은 화면을 그린 뒤에만 읽을 수 있어서, 첫 렌더 직후에 판단합니다.
  useEffect(() => {
    const timer = setTimeout(() => setIsOpen(!popup.isHidden), 0);
    return () => clearTimeout(timer);
  }, [popup]);

  useEffect(() => {
    if (isOpen) closeRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  if (!isOpen) return null;

  function close() {
    if (hideForever) popup.hideForever();
    setIsOpen(false);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="notice-popup-title"
      onKeyDown={(e) => e.key === "Escape" && close()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6"
    >
      <NoticePopupCard title={popup.title} body={popup.body} titleId="notice-popup-title">
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          className="mt-6 w-full rounded-xl bg-night-700 py-3 text-sm font-semibold text-white transition hover:bg-night-800"
        >
          {NoticePopup.CLOSE_LABEL}
        </button>
        <label className="mt-3 inline-flex cursor-pointer items-center gap-2 px-2 py-1 text-xs text-stone-500">
          <input type="checkbox" checked={hideForever} onChange={(e) => setHideForever(e.target.checked)} className="accent-night-700" />
          {NoticePopup.HIDE_LABEL}
        </label>
      </NoticePopupCard>
    </div>
  );
}
