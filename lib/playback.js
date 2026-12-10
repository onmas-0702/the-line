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

/** 화면을 옮겨 다녀도 이어지는 하나의 재생기 — 루트 레이아웃에 그려 둔 숨은 <audio>. 아이폰은 "누르는 순간" 시작한 재생만 소리를
 *  허락해서, 메인의 "지금 듣기"는 누를 때 여기서 재생을 시작하고 콘텐츠 화면이 이어받습니다
 *  (components/content/useContentPlayer.js). 콘텐츠 화면을 떠나면 멈춥니다. */
export class SharedAudio {
  static #el = null;
  static #itemId = null;
  static #pauseTimer = null;

  /** 루트 레이아웃이 그리는 숨은 <audio>(components/common/SharedAudioElement.js)를 등록합니다. */
  static attach(el) {
    if (el) SharedAudio.#el = el;
  }

  static element() {
    if (typeof window === "undefined") return null;
    return SharedAudio.#el;
  }

  /** item을 처음부터 재생 — 아이폰에서는 반드시 누르기(탭) 처리 안에서 부르세요. */
  static play(item) {
    const el = SharedAudio.element();
    if (!el || !item?.previewUrl) return false;
    SharedAudio.cancelPause();
    // 같은 파일을 다시 넣으면(두 번째 "지금 듣기") 아이폰 홈 화면 앱에서 소리가 안 나는 일이 있어,
    // 이미 불러온 파일이면 처음으로 되감기만 합니다.
    const sameSource = el.currentSrc === item.previewUrl || el.getAttribute("src") === item.previewUrl;
    if (!sameSource) {
      el.pause();
      el.src = item.previewUrl;
    }
    el.currentTime = 0;
    SharedAudio.#itemId = item.id;
    el.play().catch(() => {});
    return true;
  }

  /** 지금 불러온 콘텐츠가 이 id인지. */
  static isLoaded(id) {
    return Boolean(id) && SharedAudio.#itemId === id && Boolean(SharedAudio.#el?.src);
  }

  /** 화면을 떠날 때 — 바로 다음 화면이 이어받을 수 있게 아주 잠깐 뒤에 멈춥니다. */
  static pauseSoon() {
    clearTimeout(SharedAudio.#pauseTimer);
    SharedAudio.#pauseTimer = setTimeout(() => SharedAudio.#el?.pause(), 0);
  }

  static cancelPause() {
    clearTimeout(SharedAudio.#pauseTimer);
    SharedAudio.#pauseTimer = null;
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

  /** 바로 재생을 쓸 수 있는지 — 홈 화면에 추가한 앱(아이폰)에서는 소리가 안 나는 일이 잦아,
   *  화면만 옮기고 콘텐츠 화면의 ▶로 듣게 합니다. 일반 브라우저에서는 바로 재생합니다. */
  static isSupported() {
    if (typeof window === "undefined") return false;
    const standalone = window.navigator.standalone === true || window.matchMedia?.("(display-mode: standalone)").matches;
    return !standalone;
  }

  /** "지금 듣기"를 누르는 순간 — 바로 재생을 쓸 수 있으면 그 자리에서 재생을 시작합니다. */
  static start(item) {
    if (AutoPlayLink.isSupported()) SharedAudio.play(item);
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
