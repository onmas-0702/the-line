"use client";

// 콘텐츠 관리 목록의 공유 버튼 — 누르면 "카카오톡으로 보내기 / 링크 복사" 작은 메뉴.
// 실제 보내기·복사는 lib/contentSharing.js(KakaoShare, LinkCopy)가 합니다.

import { useEffect, useRef, useState } from "react";
import { Link2, MessageCircle, Share2 } from "lucide-react";
import { KakaoShare, LinkCopy } from "@/lib/contentSharing";

const MESSAGES = {
  copied: "링크를 복사했습니다.",
  kakaoCopied: "링크를 복사했습니다. 카카오톡 대화창에 붙여 넣어 주시기 바랍니다.",
  failed: "공유하지 못했습니다. 다시 시도해 주시기 바랍니다.",
};

/** target: ShareTarget. onNotice(문구)로 결과를 알려 줍니다. */
export default function ContentShareMenu({ target, onNotice }) {
  const [isOpen, setIsOpen] = useState(false);
  const boxRef = useRef(null);

  // 메뉴 밖을 누르면 닫습니다.
  useEffect(() => {
    if (!isOpen) return;
    function close(e) {
      if (!boxRef.current?.contains(e.target)) setIsOpen(false);
    }
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [isOpen]);

  async function sendKakao() {
    setIsOpen(false);
    const outcome = await KakaoShare.send(target.fresh());
    if (outcome === "copied") onNotice(MESSAGES.kakaoCopied);
    if (outcome === "failed") onNotice(MESSAGES.failed);
  }

  async function copyLink() {
    setIsOpen(false);
    const outcome = await LinkCopy.copy(target.fresh().url);
    onNotice(outcome === "copied" ? MESSAGES.copied : MESSAGES.failed);
  }

  const item = "flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-stone-700 hover:bg-stone-50";

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-8 w-8 items-center justify-center rounded-full text-stone-500 hover:bg-stone-100"
        aria-label="공유"
        aria-expanded={isOpen}
        title="공유"
      >
        <Share2 size={15} />
      </button>
      {isOpen && (
        <div className="absolute right-0 top-9 z-20 w-44 overflow-hidden rounded-xl border border-stone-200 bg-white py-1 shadow-lg">
          <button type="button" onClick={sendKakao} className={item}>
            <MessageCircle size={15} className="text-[#3A1D1D]" fill="#FEE500" /> 카카오톡으로 보내기
          </button>
          <button type="button" onClick={copyLink} className={item}>
            <Link2 size={15} className="text-stone-500" /> 링크 복사
          </button>
        </div>
      )}
    </div>
  );
}
