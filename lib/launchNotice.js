// 시작 전 안내 — 서비스 시작일(한국 시간) 전까지 메인의 "오늘의 메시지" 자리에 안내 이미지와 문구를 보여 줍니다.
// 시작일이 되면 저절로 오늘의 메시지 카드로 바뀝니다. 날짜·문구·이미지는 여기만 고치면 됩니다.

export class LaunchNotice {
  static START_AT = new Date("2026-12-25T00:00:00+09:00");
  static MESSAGE = "12월25일부터 시작합니다";
  static IMAGE = "/launch-notice.jpg";
  /** 이미지에서 보여 줄 세로 위치(위 0% ~ 아래 100%) — 책상 위 책이 보이도록 조금 아래쪽. */
  static IMAGE_FOCUS = "center 62%";

  static isActive(now = new Date()) {
    return now < LaunchNotice.START_AT;
  }
}
