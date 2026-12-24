// 더 라인 service worker — 휴대폰 푸시 알림을 받아 보여주고, 누르면 그 콘텐츠 화면을 엽니다.
// (lib/notifications.js의 WebPushDevice가 등록, 보내는 쪽은 lib/publicationNotifier.js)

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// 홈 화면 아이콘의 새 글 숫자 — 알림이 올 때마다 하나씩 올리고, 더 라인을 열면 지웁니다(lib/appBadge.js).
const BADGE_STORE = "the-line-badge";
const BADGE_KEY = "/__badge-count";

async function raiseBadge() {
  if (!self.navigator.setAppBadge) return;
  const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  if (windows.some((client) => client.visibilityState === "visible")) return; // 지금 보고 있으면 올리지 않음
  const store = await caches.open(BADGE_STORE);
  const saved = await store.match(BADGE_KEY);
  const count = (saved ? Number(await saved.text()) || 0 : 0) + 1;
  await store.put(BADGE_KEY, new Response(String(count)));
  await self.navigator.setAppBadge(count);
}

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "은혜의 밤, THE LINE";
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(title, {
        body: data.body || "새 메시지가 올라왔습니다.",
        icon: "/icons/icon-192.png",
        badge: "/icons/badge-96.png", // 안드로이드 상태 표시줄의 작은 흰 그림
        tag: data.tag,
        renotify: Boolean(data.tag), // 같은 글을 다시 예약해 알릴 때도 소리·진동이 나게
        data: { url: data.url || "/" },
      }),
      raiseBadge().catch(() => {}), // 숫자를 못 올려도 알림은 그대로 보여줌
    ])
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      for (const client of windows) {
        if (client.url === url && "focus" in client) return client.focus();
      }
      return self.clients.openWindow(url);
    })
  );
});
