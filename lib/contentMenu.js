// 메뉴 "콘텐츠" 묶음 — 묵상 콘텐츠(/contents)와 준비 중인 항목들.

import { FeatureKey } from "@/lib/features";
import { Slogan } from "@/lib/slogan";

export class ContentMenu {
  static TITLE = "콘텐츠";
  /** 묵상 콘텐츠 페이지 맨 위 슬로건. */
  static SLOGAN = new Slogan("하루의 끝,\n*말씀으로 쉬어 갑니다.*");

  static MEDITATION = Object.freeze({ label: "묵상 콘텐츠", href: "/contents" });

  /** 메뉴에 이름만 보이는 준비 중 항목. */
  static UPCOMING = Object.freeze([
    { label: "전자서적(준비중)", href: null, switchKey: FeatureKey.MENU_EBOOK },
    { label: "온라인 강의(준비중)", href: null, switchKey: FeatureKey.MENU_LECTURE },
  ]);

  /** "많이 들은 콘텐츠" 줄에 보여 줄 개수. */
  static POPULAR_COUNT = 10;
}
