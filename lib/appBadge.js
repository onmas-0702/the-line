// 홈 화면 아이콘의 새 글 숫자(배지).
//   AppBadge — 앱을 열면 숫자를 지웁니다. 숫자를 올리는 쪽은 알림을 받는 public/sw.js입니다.
//
// 아이폰(iOS 16.4 이상, 홈 화면에 추가한 앱)은 숫자가 뜹니다. 안드로이드는 숫자 대신, 떠 있는 알림이
// 있으면 휴대폰이 아이콘에 점을 붙이므로 앱을 열 때 떠 있던 알림을 닫아 점도 함께 지웁니다.

export class AppBadge {
  /** public/sw.js의 BADGE_STORE와 같아야 합니다(숫자를 기억해 두는 곳). */
  static STORE = "the-line-badge";

  /** 화면이 보이는 동안에는 숫자를 지워 둡니다. 해제 함수를 돌려줍니다. */
  static watch(doc = document) {
    const clearIfVisible = () => {
      if (doc.visibilityState === "visible") AppBadge.clear();
    };
    clearIfVisible();
    doc.addEventListener("visibilitychange", clearIfVisible);
    return () => doc.removeEventListener("visibilitychange", clearIfVisible);
  }

  static async clear() {
    try {
      if ("caches" in window) await window.caches.delete(AppBadge.STORE);
      await navigator.clearAppBadge?.();
      const registration = await navigator.serviceWorker?.getRegistration();
      const shown = (await registration?.getNotifications?.()) || [];
      shown.forEach((notification) => notification.close());
    } catch {
      // 숫자를 지원하지 않는 브라우저 — 할 일이 없습니다.
    }
  }
}
