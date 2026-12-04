// 메인 상단 밤하늘 그림 — 기간 한정 그림(성탄 등)이 있으면 그 기간에만 바꿔 보여 줍니다.
// 기간이 끝나면 저절로 기본 그림으로 돌아갑니다. 시각은 한국 시간(+09:00) 기준.

export class SeasonalHero {
  static DEFAULT = "/hero-night-village.webp";

  /** 기간 한정 그림 — until 이전까지만(포함 안 함). 새 행사는 여기에 한 줄 추가. */
  static SEASONS = Object.freeze([
    { name: "성탄 2026", src: "/hero-christmas.webp", until: new Date("2027-01-01T00:00:00+09:00") },
  ]);

  /** 지금 보여 줄 그림 주소. */
  static current(now = new Date()) {
    const season = SeasonalHero.SEASONS.find((s) => now < s.until);
    return season ? season.src : SeasonalHero.DEFAULT;
  }
}
