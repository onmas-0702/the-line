"use client";

// 콘텐츠 화면의 재생 보조 — 진행바 위치 계산, 화면을 한동안 안 만지면 글자를 숨기는 "감상 모드", 공유하기.
//   SeekBar     — 재생 위치 ↔ 진행바 비율, 누른 곳 → 재생 위치
//   IdleScreen  — 일정 시간 손대지 않으면 <html data-idle>을 붙이고, 만지면 바로 뗍니다(숨길 요소는 data-idle-hide)
//   ContentShare — 휴대폰 공유창(navigator.share) → 안 되면 주소 복사

export class SeekBar {
  /** 0~1 진행 비율. */
  static fraction(elapsed, duration) {
    if (!duration || !Number.isFinite(duration)) return 0;
    return Math.min(1, Math.max(0, elapsed / duration));
  }

  /** 진행바의 clientX 위치 → 재생 위치(초). */
  static secondsAt(clientX, rect, duration) {
    if (!rect.width || !duration) return 0;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return ratio * duration;
  }
}

export class IdleScreen {
  static ATTRIBUTE = "idle";
  static DEFAULT_TIMEOUT_MS = 4000;
  static #EVENTS = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"];

  #timer = null;
  #timeoutMs;
  #wake = () => this.#reset();

  constructor({ timeoutMs = IdleScreen.DEFAULT_TIMEOUT_MS } = {}) {
    this.#timeoutMs = timeoutMs;
  }

  start() {
    if (typeof window === "undefined") return;
    for (const type of IdleScreen.#EVENTS) window.addEventListener(type, this.#wake, { passive: true });
    this.#reset();
  }

  stop() {
    if (typeof window === "undefined") return;
    for (const type of IdleScreen.#EVENTS) window.removeEventListener(type, this.#wake);
    clearTimeout(this.#timer);
    IdleScreen.#set(false);
  }

  #reset() {
    IdleScreen.#set(false);
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => IdleScreen.#set(true), this.#timeoutMs);
  }

  static #set(idle) {
    const root = document.documentElement;
    if (idle) root.dataset[IdleScreen.ATTRIBUTE] = "";
    else delete root.dataset[IdleScreen.ATTRIBUTE];
  }
}

/** 재생 중 표시 — 콘텐츠를 재생하는 동안 <html data-playing>을 붙여, 맨 위 주메뉴처럼
 *  data-hide-while-playing이 붙은 요소를 숨깁니다(멈추거나 화면을 떠나면 다시 보임). */
export class PlayingScreen {
  static ATTRIBUTE = "playing";

  static set(playing) {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (playing) root.dataset[PlayingScreen.ATTRIBUTE] = "";
    else delete root.dataset[PlayingScreen.ATTRIBUTE];
  }
}

/** "바로 듣기" 링크 — 콘텐츠 화면 주소에 ?play=1을 붙여 보내면, 콘텐츠 화면이 열리자마자 재생을
 *  시작합니다(브라우저가 자동 재생을 막으면 재생 버튼을 누르면 됨). */
export class AutoPlayLink {
  static PARAM = "play";

  static href(contentHref) {
    return `${contentHref}${contentHref.includes("?") ? "&" : "?"}${AutoPlayLink.PARAM}=1`;
  }

  static isRequested(searchParams) {
    return AutoPlayLink.isSupported() && searchParams?.get(AutoPlayLink.PARAM) === "1";
  }

  /** 바로 재생을 쓸 수 있는지 — 아이폰·아이패드(Safari·홈 화면 앱)는 화면을 옮긴 뒤 저절로 시작한 소리를
   *  막아서, 콘텐츠 화면만 열고 ▶를 눌러 듣게 합니다. 그 외 기기(컴퓨터·안드로이드)는 바로 재생합니다. */
  static isSupported() {
    if (typeof window === "undefined") return false;
    const { userAgent, maxTouchPoints } = window.navigator;
    const isAppleMobile = /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
    return !isAppleMobile;
  }
}

export class ContentShare {
  /** @returns {"shared"|"copied"|"cancelled"|"failed"} */
  static async share({ title, url }) {
    if (typeof navigator === "undefined") return "failed";
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return "shared";
      } catch (err) {
        if (err?.name === "AbortError") return "cancelled";
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      return "copied";
    } catch {
      return "failed";
    }
  }
}

/** 재생 진단 기록 — 콘텐츠 주소에 ?debug=1을 붙이면 화면 아래에 보여 줍니다(아이폰 문제 확인용). */
export class PlaybackLog {
  static PARAM = "debug";
  static #lines = [];
  static #listeners = new Set();

  static #STORAGE_KEY = "theline:playback-debug";
  static #taps = [];

  /** 주소에 ?debug=1이 있거나, 이 기기에서 켜 둔 경우(홈 화면 앱은 주소창이 없어 제목 5번 누르기로 켭니다). */
  static isOn(searchParams) {
    if (searchParams?.get(PlaybackLog.PARAM) === "1") return true;
    try {
      return typeof window !== "undefined" && window.localStorage.getItem(PlaybackLog.#STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  }

  /** 제목을 3초 안에 5번 누르면 켜고/끕니다. 바뀌었으면 새 상태(true/false), 아니면 null. */
  static tap(currentlyOn) {
    const now = Date.now();
    PlaybackLog.#taps = [...PlaybackLog.#taps.filter((t) => now - t < 3000), now];
    if (PlaybackLog.#taps.length < 5) return null;
    PlaybackLog.#taps = [];
    const next = !currentlyOn;
    try {
      if (next) window.localStorage.setItem(PlaybackLog.#STORAGE_KEY, "1");
      else window.localStorage.removeItem(PlaybackLog.#STORAGE_KEY);
    } catch {
      // 저장소를 못 쓰면 이번 화면에서만
    }
    return next;
  }

  static add(message) {
    const time = new Date().toLocaleTimeString("ko-KR", { hour12: false });
    PlaybackLog.#lines = [...PlaybackLog.#lines.slice(-14), `${time} ${message}`];
    for (const fn of PlaybackLog.#listeners) fn(PlaybackLog.#lines);
  }

  static subscribe(fn) {
    PlaybackLog.#listeners.add(fn);
    fn(PlaybackLog.#lines);
    return () => PlaybackLog.#listeners.delete(fn);
  }

  /** <audio> 상태 한 줄. */
  static describe(el) {
    if (!el) return "audio 없음";
    return `paused=${el.paused} t=${el.currentTime.toFixed(1)} ready=${el.readyState} net=${el.networkState} err=${el.error?.code ?? "-"}`;
  }
}
