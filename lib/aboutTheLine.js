// 소개 메뉴의 "The line 보기"(/about)와 "The line 경영"(/about/management) 내용.
// 문구는 여기만 고치면 두 화면에 그대로 반영됩니다.

export class AboutTheLine {
  static PATH = "/about";
  static TITLE = "The line 보기";

  static INTRO_LINES = Object.freeze(["밤은 하루가 끝나는 시간이 아니라", "하나님을 다시 만나는 시간입니다."]);

  /** The line이 잇는 세 가지 선. */
  static LINES = Object.freeze(["하나님과 나를 잇는 선", "말씀과 삶을 잇는 선", "사람과 사람을 잇는 선"]);
  static LINES_CLOSING = "그래서 은혜의 밤, The line입니다.";

  static PRINCIPLES = Object.freeze([
    { title: "이념", text: "말씀으로 하나님과 연결하고 세상을 잇는다." },
    { title: "목적", text: "하루의 끝 시간에 말씀으로 상한 마음을 치유하고 하나님의 선교에 동역한다." },
  ]);
}

export class TheLineManagement {
  static PATH = `${AboutTheLine.PATH}/management`;
  static TITLE = "The line 경영";

  static INTRO_LINES = Object.freeze(["The line은", "정관에 따른 운영에 충실합니다."]);

  /** 조직 — 위에서 아래 순서. */
  static ORGANIZATION = Object.freeze(["대표", "운영위원", "후원회원", "멤버십 회원", "구독회원"]);

  static BUSINESSES = Object.freeze(["묵상 콘텐츠 제작", "온라인 강의", "출판", "선교 및 구제사업"]);

  static DOMAIN = "https://theline.it.kr";
}
