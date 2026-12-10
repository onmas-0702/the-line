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

  /** 바로 재생할지 — 홈 화면 앱으로 열었으면 하지 않습니다(콘텐츠 화면만 열고 ▶로 듣기, 오전 10시 방식). */
  static isRequested(searchParams) {
    return !HomeScreenApp.isActive() && searchParams?.get(AutoPlayLink.PARAM) === "1";
  }
}

/** 홈 화면에 추가한 아이콘(주소창 없는 앱 화면)으로 열었는지 — 아이폰·안드로이드 모두.
 *  아이폰 홈 화면 앱은 화면을 옮긴 뒤 시작하는 재생을 막으면서도 "재생 시작" 신호를 보내서,
 *  앱 화면에서는 예전(오전 10시) 재생 방식을 씁니다. */
export class HomeScreenApp {
  static #MODES = ["standalone", "fullscreen", "minimal-ui"];

  static isActive() {
    if (typeof window === "undefined") return false;
    if (window.navigator.standalone === true) return true; // 아이폰
    return HomeScreenApp.#MODES.some((mode) => window.matchMedia?.(`(display-mode: ${mode})`).matches); // 안드로이드 등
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
