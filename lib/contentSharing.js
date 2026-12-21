// 콘텐츠 공유 — 카카오톡으로 보내기 · 링크 복사.
//   ShareTarget — 공유할 콘텐츠(제목·주소·이미지). 불변.
//   KakaoShare  — 카카오톡 보내기. 카카오 JavaScript 키(NEXT_PUBLIC_KAKAO_JS_KEY)가 있으면 카카오 SDK로
//                 카드 모양 메시지를 보내고, 없으면 휴대폰 공유창(navigator.share — 카카오톡을 고를 수 있음).
//                 공유창도 없는 컴퓨터에서는 링크를 복사하고 "카카오톡에 붙여 넣어 주세요"라고 알려 줍니다.
//   LinkCopy    — 주소를 클립보드로.
//
// 카카오 키 등록: 카카오 디벨로퍼스 ▶ 내 애플리케이션 ▶ 앱 키 ▶ JavaScript 키를 .env.local·Vercel에
// NEXT_PUBLIC_KAKAO_JS_KEY로 넣고, 플랫폼 ▶ Web ▶ 사이트 도메인에 https://theline.it.kr 을 등록합니다.

export class ShareTarget {
  constructor({ title, url, imageUrl = "", description = "" }) {
    this.title = title;
    this.url = url;
    this.imageUrl = imageUrl;
    this.description = description;
    Object.freeze(this);
  }

  /** 상대 주소(/theline/content/…)를 지금 사이트 기준의 전체 주소로. */
  static absolute(path) {
    if (/^https?:\/\//.test(path)) return path;
    return typeof window === "undefined" ? path : new URL(path, window.location.origin).href;
  }

  /** 공유할 때마다 주소 끝의 표시(?v=…)를 새로 붙입니다. 카카오톡은 미리보기를 주소별로 저장해 두어서,
   *  같은 주소를 다시 보내면 예전 제목·그림이 나오기 때문입니다. 이미 붙어 있으면 새 값으로 바꿉니다. */
  static freshUrl(url, now = Date.now()) {
    const fresh = new URL(url);
    fresh.searchParams.set("v", now.toString(36));
    return fresh.href;
  }

  /** 새 표시를 붙인 공유 대상(누르는 순간에 만듭니다). */
  fresh() {
    return new ShareTarget({ ...this, url: ShareTarget.freshUrl(this.url) });
  }
}

export class LinkCopy {
  /** @returns {"copied"|"failed"} */
  static async copy(url) {
    try {
      await navigator.clipboard.writeText(url);
      return "copied";
    } catch {
      return "failed";
    }
  }
}

export class KakaoShare {
  static SDK_URL = "https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js";
  static FALLBACK_IMAGE = "/apple-touch-icon.png";
  static #loading = null;

  static get appKey() {
    return process.env.NEXT_PUBLIC_KAKAO_JS_KEY || "";
  }

  /** 카카오 SDK를 한 번만 불러와 초기화합니다. 키가 없거나 실패하면 null. */
  static async #sdk() {
    if (!KakaoShare.appKey || typeof window === "undefined") return null;
    if (!KakaoShare.#loading) {
      KakaoShare.#loading = new Promise((resolve) => {
        const ready = () => {
          const kakao = window.Kakao;
          if (!kakao) return resolve(null);
          if (!kakao.isInitialized()) kakao.init(KakaoShare.appKey);
          resolve(kakao);
        };
        if (window.Kakao) return ready();
        const script = document.createElement("script");
        script.src = KakaoShare.SDK_URL;
        script.async = true;
        script.onload = ready;
        script.onerror = () => resolve(null);
        document.head.appendChild(script);
      }).then((kakao) => {
        if (!kakao) KakaoShare.#loading = null; // 다음에 다시 시도
        return kakao;
      });
    }
    return KakaoShare.#loading;
  }

  /** @param {ShareTarget} target @returns {"sent"|"shared"|"copied"|"cancelled"|"failed"} */
  static async send(target) {
    const kakao = await KakaoShare.#sdk();
    if (kakao?.Share) {
      try {
        kakao.Share.sendDefault({
          objectType: "feed",
          content: {
            title: target.title,
            description: target.description,
            imageUrl: ShareTarget.absolute(target.imageUrl || KakaoShare.FALLBACK_IMAGE),
            link: { mobileWebUrl: target.url, webUrl: target.url },
          },
          buttons: [{ title: "듣기", link: { mobileWebUrl: target.url, webUrl: target.url } }],
        });
        return "sent";
      } catch {
        // 아래 방법으로
      }
    }
    if (navigator.share) {
      try {
        await navigator.share({ title: target.title, url: target.url });
        return "shared";
      } catch (err) {
        if (err?.name === "AbortError") return "cancelled";
      }
    }
    return LinkCopy.copy(target.url);
  }
}
