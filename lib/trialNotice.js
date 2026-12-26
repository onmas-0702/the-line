// 시범운영 안내 팝업 — 메인 페이지를 열 때마다 보여 줍니다. "다시 보지 않기"를 고르고 닫으면 이 브라우저에서는 더 뜨지 않습니다.
// 기간이 지나면 저절로 사라집니다. 문구·기간은 여기만 고치면 됩니다.

import { OneTimeNotice } from "@/lib/oneTimeNotice";

export class TrialNotice {
  static TITLE = "시범운영 안내";
  static LINES = Object.freeze(["12월 26일부터 한 달간 시범운영합니다.", "멤버십 기능은 1월 중 이용하실 수 있습니다."]);
  static HIDE_LABEL = "다시 보지 않기";
  static CLOSE_LABEL = "확인";

  /** 한국 시각 2026-12-26 0시부터 2027-01-25 밤 12시까지. */
  static STARTS_AT = new Date("2026-12-26T00:00:00+09:00");
  static ENDS_AT = new Date("2027-01-26T00:00:00+09:00");

  static #memory = new OneTimeNotice("trial-2026-12");

  static isOpenPeriod(now = new Date()) {
    return now >= TrialNotice.STARTS_AT && now < TrialNotice.ENDS_AT;
  }

  /** 브라우저에서만 부릅니다(저장소를 읽음). */
  static shouldShow(now = new Date()) {
    return TrialNotice.isOpenPeriod(now) && !TrialNotice.#memory.isDismissed;
  }

  static hideForever() {
    TrialNotice.#memory.dismiss();
  }
}
