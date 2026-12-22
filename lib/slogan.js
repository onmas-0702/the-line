// 안내 페이지 맨 위 슬로건 — 줄바꿈과 강조를 글 안에 표시해 두면 화면(components/site/SiteType.js의 SloganHeader)이 그립니다.
//   줄바꿈: \n     강조(파란 글자): *별표로 감싼 부분*, 나머지는 회색
//   예: new Slogan("밤은 하루가 끝나는\n시간이 아니라 *하나님을\n다시 만나는 시간입니다.*")

export class Slogan {
  /** lines: 줄마다 [{ text, strong }] */
  constructor(source) {
    const lines = [[]];
    source.split("*").forEach((part, index) => {
      const strong = index % 2 === 1;
      part.split("\n").forEach((text, lineIndex) => {
        if (lineIndex > 0) lines.push([]);
        if (text) lines.at(-1).push(Object.freeze({ text, strong }));
      });
    });
    this.lines = Object.freeze(lines.map((line) => Object.freeze(line)));
    Object.freeze(this);
  }
}
