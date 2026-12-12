// 콘텐츠 원고 — 제작·수정 화면의 "원고 첨부"에서 씁니다(이용자용 원고 다운로드는 없습니다).
//   ScriptChoice   — 원고를 그대로 둘지 / 새 파일로 바꿀지 / 뺄지. 불변(바꾸면 새 인스턴스).

export class ScriptChoice {
  static KEEP = "keep";
  static REPLACE = "replace";
  static REMOVE = "remove";

  constructor({ mode = ScriptChoice.KEEP, file = null, currentName = "" } = {}) {
    this.mode = mode;
    this.file = file; // REPLACE일 때의 새 파일
    this.currentName = currentName; // 이미 저장된 원고 이름("" = 없음)
    Object.freeze(this);
  }

  /** 저장된 콘텐츠의 지금 원고로 시작(새로 만들 때는 item 없이). */
  static of(item = null) {
    return new ScriptChoice({ currentName: item?.scriptUrl ? item.scriptFileName || "원고" : "" });
  }

  withFile(file) {
    return new ScriptChoice({ mode: ScriptChoice.REPLACE, file, currentName: this.currentName });
  }

  /** 새로 고른 파일 취소·빼기 취소는 원래대로, 원래 원고만 있으면 빼기. */
  cleared() {
    if (this.mode !== ScriptChoice.KEEP || !this.currentName) {
      return new ScriptChoice({ currentName: this.currentName });
    }
    return new ScriptChoice({ mode: ScriptChoice.REMOVE, currentName: this.currentName });
  }

  get isChanged() {
    return this.mode !== ScriptChoice.KEEP;
  }

  /** 화면에 보여 줄 원고 이름("" = 원고 없음). */
  get shownName() {
    if (this.mode === ScriptChoice.REPLACE) return this.file?.name || "";
    if (this.mode === ScriptChoice.REMOVE) return "";
    return this.currentName;
  }

  /** 저장할 때 넘길 파일(빼기는 null). */
  get fileToSave() {
    return this.mode === ScriptChoice.REPLACE ? this.file : null;
  }
}
