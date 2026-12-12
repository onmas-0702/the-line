// 메뉴 "콘텐츠" 묶음 — 묵상 콘텐츠(/contents)와 준비 중인 항목들.

export class ContentMenu {
  static TITLE = "콘텐츠";

  static MEDITATION = Object.freeze({ label: "묵상 콘텐츠", href: "/contents" });

  /** 메뉴에 이름만 보이는 준비 중 항목. */
  static UPCOMING = Object.freeze(["전자서적(준비 중)", "온라인 강의(준비 중)"]);

  /** "많이 들은 콘텐츠" 줄에 보여 줄 개수. */
  static POPULAR_COUNT = 10;
}
