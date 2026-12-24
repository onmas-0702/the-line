// 서버 전용 — 공개 시각이 지난 콘텐츠를 알림을 켠 회원의 휴대폰으로 푸시합니다.
// app/api/notifications/dispatch/route.js가 부릅니다(예약 작업/크론 또는 사이트 방문 때 DispatchTrigger).
//
//   PushConfig          — 서버 환경변수(키) 확인
//   PublicationNotifier — 발송할 콘텐츠 고르기 → 한 번만 보내도록 먼저 "보냄" 표시 → 회원 기기로 발송
//
// 필요한 환경변수(.env.local / Vercel):
//   SUPABASE_SERVICE_ROLE_KEY      — 모든 회원의 알림 기기를 읽기 위한 서버 전용 키(브라우저에 절대 노출 금지)
//   NEXT_PUBLIC_VAPID_PUBLIC_KEY   — 푸시 공개 키(브라우저가 구독할 때 씀)
//   VAPID_PRIVATE_KEY              — 푸시 비밀 키(서버 전용)
//   VAPID_SUBJECT                  — 연락처(mailto:… 또는 https://…) — 푸시 서비스가 문제 있을 때 연락하는 곳
// 키는 `npx web-push generate-vapid-keys`로 만듭니다.

import webpush from "web-push";
import { createClient } from "@supabase/supabase-js";
import { ExpoPushSender } from "@/lib/appPush";
import { Channel, ChannelDisplayName, ChannelSlug } from "@/lib/channel";

export class PushConfig {
  constructor(env = process.env) {
    this.supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL || "";
    this.serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY || "";
    this.publicKey = env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "";
    this.privateKey = env.VAPID_PRIVATE_KEY || "";
    this.subject = env.VAPID_SUBJECT || "";
    Object.freeze(this);
  }

  /** 빠진 환경변수 이름들(없으면 []). */
  get missing() {
    return Object.entries({
      NEXT_PUBLIC_SUPABASE_URL: this.supabaseUrl,
      SUPABASE_SERVICE_ROLE_KEY: this.serviceRoleKey,
      NEXT_PUBLIC_VAPID_PUBLIC_KEY: this.publicKey,
      VAPID_PRIVATE_KEY: this.privateKey,
      VAPID_SUBJECT: this.subject,
    })
      .filter(([, value]) => !value)
      .map(([name]) => name);
  }

  get isReady() {
    return this.missing.length === 0;
  }
}

export class PublicationNotifier {
  static BATCH = 10; // 한 번에 다룰 콘텐츠 수
  static PAGE = 1000; // 기기 목록을 한 번에 읽는 수
  static CONCURRENCY = 50; // 함께 보내는 기기 수
  static MAX_AGE_HOURS = 24; // 이보다 오래 전에 공개된 것은 늦은 알림이 되므로 보내지 않고 "보냄"만 표시

  constructor(config = new PushConfig()) {
    this.config = config;
    this.db = createClient(config.supabaseUrl, config.serviceRoleKey, { auth: { persistSession: false } });
    webpush.setVapidDetails(config.subject, config.publicKey, config.privateKey);
  }

  /** 발송 한 번. { sent, removed, contents } */
  async dispatch(now = new Date()) {
    const due = await this.#dueContents(now);
    if (due.length === 0) return { sent: 0, removed: 0, contents: [] };

    const contents = [];
    for (const content of due) {
      // 동시에 두 번 불려도 한 번만 보내도록, 먼저 "보냄" 표시를 차지한 쪽만 보냅니다.
      if (await this.#claim(content.id, now)) contents.push(content);
    }
    const fresh = contents.filter((c) => now - new Date(c.publish_at) <= PublicationNotifier.MAX_AGE_HOURS * 3600 * 1000);
    if (fresh.length === 0) return { sent: 0, removed: 0, contents: contents.map((c) => c.id) };

    const devices = await this.#memberDevices();
    // 앱(아이폰·안드로이드) 기기도 같은 알림을 받습니다(0028, lib/appPush.js).
    const appSender = new ExpoPushSender(this.db);
    const appTokens = await appSender.memberTokens();
    let sent = 0;
    let removed = 0;
    let failed = 0;
    for (const content of fresh) {
      const message = PublicationNotifier.#payload(content);
      const payload = JSON.stringify(message);
      const web = await this.#sendAll(devices, payload);
      sent += web.sent;
      removed += web.removed;
      failed += web.failed;
      if (appTokens.length) {
        const app = await appSender.send(appTokens, message);
        sent += app.sent;
        removed += app.removed;
      }
    }
    return { sent, removed, failed, contents: contents.map((c) => c.id) };
  }

  async #dueContents(now) {
    // 비공개(0023)는 보내지 않습니다 — 나중에 다시 공개하면 그때 보냅니다. 0023 전 DB면 그 조건 없이.
    const query = (hidePrivate) => {
      let q = this.db
        .from("audios")
        .select("id, title, publish_at, channels(slug, name)")
        .is("notified_at", null)
        .lte("publish_at", now.toISOString());
      if (hidePrivate) q = q.eq("is_private", false);
      return q.order("publish_at", { ascending: true }).limit(PublicationNotifier.BATCH);
    };
    let { data, error } = await query(true);
    if (error && /is_private/.test(error.message)) ({ data, error } = await query(false));
    if (error) throw new Error(error.message);
    return data || [];
  }

  async #claim(id, now) {
    const { data, error } = await this.db
      .from("audios")
      .update({ notified_at: now.toISOString() })
      .eq("id", id)
      .is("notified_at", null)
      .select("id");
    if (error) throw new Error(error.message);
    return (data || []).length > 0;
  }

  /** 알림을 켠 회원(무료 포함)의 기기 전부 — 한 번에 1000행까지만 읽히므로 나눠 읽습니다. */
  async #memberDevices() {
    const devices = [];
    for (let from = 0; ; from += PublicationNotifier.PAGE) {
      const { data, error } = await this.db
        .from("push_subscriptions")
        .select("id, endpoint, p256dh, auth")
        .order("id")
        .range(from, from + PublicationNotifier.PAGE - 1);
      if (error) throw new Error(error.message);
      devices.push(...(data || []));
      if (!data || data.length < PublicationNotifier.PAGE) return devices;
    }
  }

  /** 기기가 많아도 제때 끝나게 여러 대씩 함께 보냅니다. → { sent, removed, failed } */
  async #sendAll(devices, payload) {
    const results = [];
    for (let i = 0; i < devices.length; i += PublicationNotifier.CONCURRENCY) {
      const chunk = devices.slice(i, i + PublicationNotifier.CONCURRENCY);
      results.push(...(await Promise.all(chunk.map((device) => this.#send(device, payload)))));
    }
    return { sent: results.filter((r) => r === "sent").length, removed: results.filter((r) => r === "gone").length, failed: results.filter((r) => r === "failed").length };
  }

  /** "sent" | "gone"(만료된 기기 — 지움) | "failed" */
  async #send(device, payload) {
    try {
      await webpush.sendNotification({ endpoint: device.endpoint, keys: { p256dh: device.p256dh, auth: device.auth } }, payload, {
        TTL: 6 * 3600,
        timeout: 10 * 1000, // 응답 없는 기기 하나가 나머지를 붙잡지 않게
      });
      return "sent";
    } catch (err) {
      if (err?.statusCode === 404 || err?.statusCode === 410) {
        await this.db.from("push_subscriptions").delete().eq("endpoint", device.endpoint);
        return "gone";
      }
      // 왜 못 보냈는지 서버 기록에 남깁니다(기기 주소는 개인 정보라 남기지 않음).
      console.error("[push] 발송 실패", err?.statusCode || err?.message || "unknown");
      return "failed";
    }
  }

  static #payload(content) {
    const slug = content.channels?.slug || ChannelSlug.DEFAULT;
    return {
      title: "새 메시지가 올라왔습니다",
      body: `${content.title || "제목 없는 나눔"}${content.channels?.name ? ` · ${new ChannelDisplayName(content.channels.name).text}` : ""}`,
      url: Channel.contentHref(slug, content.id),
      tag: `content-${content.id}`,
    };
  }
}
