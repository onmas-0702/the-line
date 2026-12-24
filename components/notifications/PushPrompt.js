"use client";

// 홈 화면 아이콘으로 연 회원에게 한 번 보여주는 "새 글 알림 받기" 카드. 알림은 휴대폰 규칙상 본인이
// 버튼을 눌러 허용해야 해서, 마이 페이지까지 가지 않아도 켤 수 있게 합니다.
//   · 로그인했고, 홈 화면 아이콘으로 열었고, 아직 알림을 켜지 않았을 때만(언제 띄울지는 lib/notifications.js의 PushInvitation)
//   · 브라우저 탭에서는 "홈 화면에 추가" 안내(InstallBanner)가 먼저라서 띄우지 않습니다.

import { useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useViewer } from "@/components/ViewerProvider";
import { BrandIcon } from "@/components/common/BrandMark";
import { usePushNotifications } from "@/components/notifications/usePushNotifications";
import { AccessPolicy } from "@/lib/access";
import { PushInvitation, WebPushDevice } from "@/lib/notifications";

function PromptCard() {
  const pathname = usePathname() || "/";
  const push = usePushNotifications();
  const [isClosed, setIsClosed] = useState(false);

  if (isClosed || !PushInvitation.shouldShow({ state: push.state, pathname })) return null;

  function close() {
    PushInvitation.dismiss();
    setIsClosed(true);
  }

  return (
    <div data-idle-hide className="fixed inset-x-3 bottom-24 z-30 mx-auto max-w-md" role="dialog" aria-label="새 글 알림 안내">
      <div className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-lg">
        <BrandIcon size={44} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-stone-900">새 글 알림 받기</p>
          <p className="mt-0.5 text-xs text-stone-500">{push.message || "새 묵상이 올라오면 알려드립니다."}</p>
        </div>
        <button
          type="button"
          onClick={push.turnOn}
          disabled={push.isBusy || push.state !== WebPushDevice.State.OFF}
          className="shrink-0 rounded-full bg-night-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-night-800 disabled:opacity-50"
        >
          {push.isBusy ? "처리 중…" : "알림 켜기"}
        </button>
        <button type="button" onClick={close} className="shrink-0 rounded-full p-1 text-stone-400 hover:bg-stone-100" aria-label="안내 닫기">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

export default function PushPrompt() {
  const viewer = useViewer();
  return AccessPolicy.canReceiveNotifications(viewer) ? <PromptCard /> : null;
}
