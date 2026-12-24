"use client";

// "휴대폰 알림 켜기/끄기" 화면들이 함께 쓰는 상태 — 마이 페이지 → 알림, 처음 안내 카드(PushPrompt).

import { useEffect, useMemo, useState } from "react";
import { useViewer } from "@/components/ViewerProvider";
import { PushSubscriptionRepository, WebPushDevice } from "@/lib/notifications";

export function usePushNotifications() {
  const viewer = useViewer();
  const repository = useMemo(() => new PushSubscriptionRepository(), []);
  const [state, setState] = useState(null); // WebPushDevice.State — 확인 전에는 null
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    WebPushDevice.status()
      .then((s) => !cancelled && setState(s.state))
      .catch(() => !cancelled && setState(WebPushDevice.State.UNSUPPORTED));
    return () => {
      cancelled = true;
    };
  }, []);

  async function turnOn() {
    setIsBusy(true);
    setMessage("");
    try {
      const result = await WebPushDevice.enable();
      if (!result.ok) {
        setMessage(result.reason);
        setState((await WebPushDevice.status()).state);
        return;
      }
      const saved = await repository.save(viewer.userId, result.subscription, navigator.userAgent);
      if (!saved.ok) {
        await WebPushDevice.disable();
        setMessage(`알림을 켜지 못했습니다: ${saved.reason}`);
        return;
      }
      setState(WebPushDevice.State.ON);
      setMessage("이 기기에서 새 메시지 알림을 받습니다.");
    } catch (e) {
      setMessage(`알림을 켜지 못했습니다: ${e?.message || "알 수 없는 오류"}`);
    } finally {
      setIsBusy(false);
    }
  }

  async function turnOff() {
    setIsBusy(true);
    setMessage("");
    try {
      const { endpoint } = await WebPushDevice.disable();
      if (endpoint) await repository.remove(endpoint);
      setState(WebPushDevice.State.OFF);
      setMessage("이 기기의 알림을 껐습니다.");
    } finally {
      setIsBusy(false);
    }
  }

  return { state, isBusy, message, turnOn, turnOff };
}
