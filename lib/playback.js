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

/** "지금 듣기" 이어받기용 숨은 <audio> — 루트 레이아웃(components/common/SharedAudioElement.js)에 하나만
 *  그려 두어 화면을 옮겨도 남습니다. 아이폰은 "누르는 순간" 시작한 재생만 소리를 내 주므로, 메인에서 누를 때
 *  여기서 재생을 시작하고 콘텐츠 화면이 이어받습니다. 이어받기가 안 되면 콘텐츠 화면은 자기 재생기(▶)로 돌아갑니다. */
export class SharedAudio {
  static #el = null;
  static #itemId = null;

  static attach(el) {
    if (el) SharedAudio.#el = el;
  }

  static element() {
    return typeof window === "undefined" ? null : SharedAudio.#el;
  }

  /** item을 처음부터 재생 — 반드시 누르기(탭) 처리 안에서 부르세요. */
  static play(item) {
    const el = SharedAudio.element();
    if (!el || !item?.previewUrl) return false;
    if (el.getAttribute("src") === item.previewUrl) {
      el.currentTime = 0;
    } else {
      el.src = item.previewUrl; // 새 파일은 처음부터 재생되므로 위치를 따로 정하지 않습니다(아이폰 안전).
    }
    SharedAudio.#itemId = item.id;
    el.play().catch(() => {});
    return true;
  }

  /** 지금 이 콘텐츠를 재생 중(또는 시작하는 중)인지. */
  static isActiveFor(id) {
    const el = SharedAudio.#el;
    return Boolean(id && el && SharedAudio.#itemId === id && !el.paused && !el.error);
  }

  static stop() {
    SharedAudio.#el?.pause();
    SharedAudio.#itemId = null;
  }
}

/** "바로 듣기" 링크 — 콘텐츠 화면 주소에 ?play=1을 붙여 보내면, 콘텐츠 화면이 열리자마자 재생을
 *  시작합니다(브라우저가 자동 재생을 막으면 재생 버튼을 누르면 됨). */
export class AutoPlayLink {
  static PARAM = "play";

  static href(contentHref) {
    return `${contentHref}${contentHref.includes("?") ? "&" : "?"}${AutoPlayLink.PARAM}=1`;
  }

  /** 링크의 onClick — 아이폰은 누르는 순간 시작한 재생만 소리를 내 주어서, 화면을 넘기기 전에 재생을 시작합니다.
   *  새 탭으로 열 때(Ctrl·⌘·Shift·Alt)는 이 화면이 그대로 남으므로 재생하지 않습니다. */
  static start(event, item) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    SharedAudio.play(item);
  }

  static isRequested(searchParams) {
    return searchParams?.get(AutoPlayLink.PARAM) === "1";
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
