// 서버 전용 — 고객지원 메일(support@…)로 온 문의를 운영자의 개인메일로 전달합니다.
// 흐름: 문의 메일 → Resend 받은편지함(Inboxes) → 웹훅(inbox.email.received) → /api/support/inbound → 개인메일
//   WebhookSignature     — 정말 Resend가 보낸 요청인지 서명 확인(Svix 방식)
//   ResendApi            — Resend에서 메일 내용 읽기·보내기
//   ForwardedMail        — 개인메일로 보낼 메일 모양(답장하면 문의한 분에게 가도록 Reply-To를 넣음)
//   SupportMailForwarder — 위 셋을 묶어 한 통을 처리
//
// 필요한 환경변수(서버 전용 — NEXT_PUBLIC_ 금지):
//   RESEND_API_KEY(Full access), RESEND_WEBHOOK_SECRET(whsec_…), SUPPORT_FORWARD_TO(받을 개인메일)

import { createHmac, timingSafeEqual } from "node:crypto";
import { PLATFORM_INFO, PLATFORM_NAME } from "@/lib/mockData";

export class WebhookSignature {
  static TOLERANCE_SECONDS = 5 * 60;

  /** 서명은 "받은 본문 그대로"로 확인해야 하므로 body는 JSON으로 바꾸기 전 글자여야 합니다. */
  static isValid({ secret, id, timestamp, signature, body, now = Date.now() }) {
    if (!secret || !id || !timestamp || !signature) return false;
    const age = Math.abs(now / 1000 - Number(timestamp));
    if (!(age <= WebhookSignature.TOLERANCE_SECONDS)) return false;
    const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
    const expected = createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest();
    return signature.split(" ").some((part) => {
      const [version, value] = part.split(",");
      if (version !== "v1" || !value) return false;
      const given = Buffer.from(value, "base64");
      return given.length === expected.length && timingSafeEqual(given, expected);
    });
  }
}

export class ResendApi {
  static BASE = "https://api.resend.com";
  #key;

  constructor(key) {
    this.#key = key;
  }

  threadEmail({ inboxId, threadId, emailId }) {
    const [inbox, thread, email] = [inboxId, threadId, emailId].map(encodeURIComponent);
    return this.#request(`/inboxes/${inbox}/threads/${thread}/emails/${email}`);
  }

  /** 같은 idempotencyKey로 다시 부르면 두 번 보내지 않습니다(웹훅이 재시도될 수 있음). */
  send(mail, idempotencyKey) {
    return this.#request("/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
      body: JSON.stringify(mail),
    });
  }

  async #request(path, options = {}) {
    const res = await fetch(`${ResendApi.BASE}${path}`, {
      ...options,
      headers: { ...options.headers, Authorization: `Bearer ${this.#key}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    // 메일 내용이 기록에 남지 않게 상태 번호만 남깁니다.
    if (!res.ok) throw new Error(`Resend ${options.method || "GET"} 실패(${res.status})`);
    return res.json();
  }
}

/** "이름 <a@b.c>" → { name, address } */
export class MailAddress {
  static parse(value) {
    const text = String(value || "").trim();
    const match = text.match(/^(.*)<([^<>]+)>$/);
    const address = (match ? match[2] : text).trim().toLowerCase();
    return { name: match ? match[1].trim().replace(/^"|"$/g, "") : "", address };
  }
}

export class ForwardedMail {
  constructor({ email, supportAddress, to }) {
    this.email = email;
    this.supportAddress = supportAddress;
    this.to = to;
    Object.freeze(this);
  }

  /** Resend 보내기 API에 넣을 값. */
  toPayload() {
    const { email } = this;
    const sender = MailAddress.parse(email.from);
    const name = (sender.name || sender.address).replace(/["<>\\\r\n]/g, " ").trim();
    const replyTo = email.reply_to?.length ? email.reply_to : [sender.address];
    return {
      from: `"${name} (${PLATFORM_NAME} 문의)" <${this.supportAddress}>`,
      to: [this.to],
      reply_to: replyTo,
      subject: `[문의] ${email.subject || "(제목 없음)"}`.replace(/[\r\n]+/g, " "),
      text: `${this.#lines().join("\n")}\n\n----------\n\n${email.text || (email.html ? "(아래 HTML 내용을 확인해 주시기 바랍니다)" : "(내용 없음)")}`,
      html: `<div style="margin-bottom:20px;padding:12px 16px;border-radius:8px;background:#eef2fb;color:#1f315f;font:14px/1.7 sans-serif">${this.#lines()
        .map(ForwardedMail.#escape)
        .join("<br>")}</div>${email.html || `<div style="white-space:pre-wrap;font:15px/1.7 sans-serif">${ForwardedMail.#escape(email.text || "(내용 없음)")}</div>`}`,
    };
  }

  /** 맨 위 안내 — 보낸 사람과 첨부파일(첨부는 Resend 받은편지함에서만 열 수 있음). */
  #lines() {
    const files = (this.email.attachments || []).map((file) => file.filename || "이름 없는 파일");
    return [
      `보낸 사람: ${this.email.from}`,
      `받은 주소: ${this.supportAddress}`,
      ...(files.length ? [`첨부파일 ${files.length}개: ${files.join(", ")} — Resend 받은편지함에서 열어 주시기 바랍니다.`] : []),
    ];
  }

  static #escape(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
}

export class SupportMailForwarder {
  static EVENT = "inbox.email.received";

  constructor({
    apiKey = process.env.RESEND_API_KEY,
    secret = process.env.RESEND_WEBHOOK_SECRET,
    forwardTo = process.env.SUPPORT_FORWARD_TO,
    supportAddress = PLATFORM_INFO.email,
    api = new ResendApi(apiKey),
  } = {}) {
    this.secret = secret;
    this.forwardTo = String(forwardTo || "").trim();
    this.supportAddress = supportAddress;
    this.api = api;
    this.isReady = Boolean(apiKey && secret && this.forwardTo);
  }

  verify({ headers, body }) {
    return WebhookSignature.isValid({
      secret: this.secret,
      id: headers.get("svix-id"),
      timestamp: headers.get("svix-timestamp"),
      signature: headers.get("svix-signature"),
      body,
    });
  }

  /** @returns {Promise<"forwarded"|"ignored">} */
  async handle(event) {
    if (event?.type !== SupportMailForwarder.EVENT || !this.#shouldForward(event.data)) return "ignored";
    const { inbox_id: inboxId, thread_id: threadId, email_id: emailId } = event.data;
    const email = await this.api.threadEmail({ inboxId, threadId, emailId });
    const mail = new ForwardedMail({ email, supportAddress: this.supportAddress, to: this.forwardTo });
    await this.api.send(mail.toPayload(), `support-forward/${emailId}`);
    return "forwarded";
  }

  /** support@ 받은편지함에 새로 온 메일만. 스팸은 빼고, 내 개인메일·support@에서 온 것도 뺍니다
   *  (자동응답 등이 서로 주고받으며 끝없이 도는 것을 막음). */
  #shouldForward(data) {
    const email = data?.email;
    if (!email || email.direction !== "inbound" || data.thread?.folder === "spam") return false;
    const support = this.supportAddress.toLowerCase();
    if (![...(email.to || []), ...(email.cc || [])].some((value) => MailAddress.parse(value).address === support)) return false;
    return ![this.forwardTo.toLowerCase(), support].includes(MailAddress.parse(email.from).address);
  }
}
