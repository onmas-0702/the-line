// 소개 메뉴의 "THE LINE 소개"(/about)·"THE LINE 운영"(/about/management)과 참여 메뉴의 스토어 내용.
// 문구는 여기만 고치면 두 화면에 그대로 반영됩니다.

import { Slogan } from "@/lib/slogan";

export class AboutTheLine {
  static PATH = "/about";
  static TITLE = "THE LINE 소개";

  static SLOGAN = new Slogan("밤은 하루가 끝나는\n시간이 아니라 *하나님을\n다시 만나는 시간입니다.*");

  /** THE LINE이 잇는 세 가지 선 — 양 끝 두 낱말. */
  static LINES = Object.freeze([
    { from: "하나님", to: "나" },
    { from: "말씀", to: "삶" },
    { from: "사람", to: "사람" },
  ]);
  static LINES_SUMMARY = "하나님과 나를, 말씀과 삶을, 사람과 사람을 잇는 선.";
  static LINES_CLOSING = "그래서 은혜의 밤, THE LINE입니다.";

  static PRINCIPLES = Object.freeze([
    { title: "이념", text: "말씀으로 하나님과 연결하고 세상을 잇는다." },
    { title: "목적", text: "하루의 끝 시간에 말씀으로 상한 마음을 치유하고 하나님의 선교에 동역한다." },
  ]);

  static DOMAIN = "https://theline.it.kr";

  /** 기본 정보(상호·브랜드·도메인). href가 있으면 링크. */
  static FACTS = Object.freeze([
    { label: "상호", value: "은혜의 밤, THE LINE" },
    { label: "브랜드", value: "THE LINE(더라인)" },
    { label: "도메인", value: "theline.it.kr", href: AboutTheLine.DOMAIN },
  ]);
}

export class TheLineManagement {
  static PATH = `${AboutTheLine.PATH}/management`;
  static TITLE = "THE LINE 운영";

  static SLOGAN = new Slogan("THE LINE은 *정관에 따른\n운영에 충실합니다.*");

  /** 주요사업 — key는 아이콘(components/site/BusinessIcon.js)의 이름. */
  static BUSINESSES = Object.freeze([
    { key: "meditation", name: "묵상 콘텐츠 제작" },
    { key: "lecture", name: "온라인 강의" },
    { key: "publishing", name: "출판" },
    { key: "mission", name: "선교 및 구제사업" },
  ]);
}

/** 참여 > THE LINE 스토어(/store) — 아직 열지 않았습니다. */
export class TheLineStore {
  static PATH = "/store";
  static TITLE = "THE LINE 스토어";
  /** 전체 메뉴에 보이는 이름 — 문을 열면 TITLE로 바꿉니다. */
  static MENU_LABEL = `${TheLineStore.TITLE}(준비중)`;
  static SLOGAN = new Slogan(`*${TheLineStore.TITLE}*`);
  static NOTICE = "추후에 공지합니다.";
}
