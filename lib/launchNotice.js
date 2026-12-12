// 시작 전 안내 — 공개된 콘텐츠가 하나도 없을 때 메인의 "오늘의 메시지" 자리에 안내 이미지와 문구를 보여 줍니다.
// 콘텐츠를 하나라도 공개하면 저절로 오늘의 메시지 카드로 바뀝니다. 문구·이미지는 여기만 고치면 됩니다.

export class LaunchNotice {
  static MESSAGE = "12월25일부터 시작합니다";
  static IMAGE = "/launch-notice.jpg";
  /** 이미지에서 보여 줄 세로 위치(위 0% ~ 아래 100%) — 책상 위 책이 보이도록 조금 아래쪽. */
  static IMAGE_FOCUS = "center 62%";

  /** 불러오기가 끝났는데 공개된 콘텐츠가 없을 때만(불러오는 동안은 오늘의 메시지 자리의 "불러오는 중"). */
  static isActive({ isLoading, hasContent }) {
    return !isLoading && !hasContent;
  }
}
