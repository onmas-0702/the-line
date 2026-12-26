// 실제로 들은 시간 재기 — 재생기(<audio>)를 따라가며 재생된 만큼만 더해, 관리자 모드의 통계로 보냅니다.
//   ListeningReport — 서버로 보내는 한 건(보내기 · 서버에서 읽기). 화면을 닫는 순간에도 가도록 sendBeacon을 씁니다.
//   ListeningMeter  — 재생기 하나를 따라가는 측정기. 진행바를 옮겨 건너뛴 구간은 세지 않습니다.
// 서버·클라이언트 양쪽에서 쓰므로 "use client"를 붙이지 않습니다.

import { ListeningDevice } from "@/lib/listeningDevice";

export class ListeningReport {
  static PATH = "/api/listening";
  static MAX_SECONDS = 3600; // 한 번에 보낼 수 있는 가장 긴 시간
  static #UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  constructor({ audioId, deviceId, seconds, finished = false }) {
    Object.assign(this, { audioId, deviceId, seconds, finished });
    Object.freeze(this);
  }

  /** 서버 — 받은 글자를 확인합니다. 잘못된 값이면 null. */
  static parse(text) {
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      return null;
    }
    const { audioId, deviceId, seconds, finished } = body || {};
    if (!ListeningReport.#UUID.test(audioId || "")) return null;
    if (typeof deviceId !== "string" || deviceId.length < 8 || deviceId.length > 64) return null;
    if (!Number.isInteger(seconds) || seconds < 0 || seconds > ListeningReport.MAX_SECONDS) return null;
    return new ListeningReport({ audioId, deviceId, seconds, finished: finished === true });
  }

  /** 브라우저 — 보내기. 실패해도 재생엔 영향 없음. */
  send() {
    const body = JSON.stringify(this);
    if (navigator.sendBeacon?.(ListeningReport.PATH, body)) return;
    fetch(ListeningReport.PATH, { method: "POST", body, keepalive: true }).catch(() => {});
  }
}

export class ListeningMeter {
  static MIN_SECONDS = 3; // 이보다 짧게 듣고 멈추면 청취로 세지 않음
  static SEND_EVERY_SECONDS = 20;

  #el;
  #send;
  #position = 0; // 마지막으로 확인한 재생 위치
  #pending = 0; // 아직 보내지 않은 들은 시간(초)
  #hasSent = false;

  /** send({ seconds, finished }) — 보낼 것이 생길 때마다 부릅니다. */
  constructor(el, send) {
    this.#el = el;
    this.#send = send;
  }

  /** item을 처음부터 재생하기 시작한 재생기를 따라갑니다. 끝나면 stop()을 부르세요. */
  static follow(el, item) {
    return new ListeningMeter(el, ({ seconds, finished }) =>
      new ListeningReport({ audioId: item.id, deviceId: ListeningDevice.id(), seconds, finished }).send()
    ).start();
  }

  #onTime = () => {
    if (this.#el.seeking) return;
    this.#advance();
    if (this.#pending >= ListeningMeter.SEND_EVERY_SECONDS) this.#flush();
  };
  #onSeek = () => {
    this.#position = this.#el.currentTime;
  };
  #onPause = () => {
    if (!this.#el.seeking) this.#advance();
    this.#flush();
  };
  #onEnded = () => {
    this.#advance();
    this.#flush({ finished: true });
  };
  #onLeave = () => {
    if (document.visibilityState === "hidden") this.#flush();
  };

  get #events() {
    return [["timeupdate", this.#onTime], ["seeking", this.#onSeek], ["seeked", this.#onSeek], ["pause", this.#onPause], ["ended", this.#onEnded]];
  }

  start() {
    for (const [type, fn] of this.#events) this.#el.addEventListener(type, fn);
    document.addEventListener("visibilitychange", this.#onLeave);
    return this;
  }

  /** 다른 콘텐츠로 바꾸거나 화면을 떠날 때 — 남은 시간을 보내고 그만 따라갑니다. */
  stop() {
    for (const [type, fn] of this.#events) this.#el.removeEventListener(type, fn);
    document.removeEventListener("visibilitychange", this.#onLeave);
    if (!this.#el.seeking) this.#advance();
    this.#flush();
  }

  #advance() {
    const now = this.#el.currentTime;
    if (now > this.#position) this.#pending += now - this.#position;
    this.#position = now;
  }

  #flush({ finished = false } = {}) {
    if (!this.#hasSent && this.#pending < ListeningMeter.MIN_SECONDS) return;
    const seconds = Math.min(Math.floor(this.#pending), ListeningReport.MAX_SECONDS);
    if (!seconds && !finished) return;
    this.#pending -= seconds;
    this.#hasSent = true;
    this.#send({ seconds, finished });
  }
}
