// 콘텐츠 제작 — "제작" 탭을 누르면 언제나 빈 화면에서 새로 시작합니다(편집하던 것을 실수로 덮어쓰지 않게).
//   NewContentStart — 바로 비워도 되는지, 먼저 물어봐야 하는지, 지금은 비우면 안 되는지 판단합니다.

export class NewContentStart {
  static TAB = "content";
  static CONFIRM = "저장하지 않은 작업이 있습니다. 지우고 새로 시작하시겠습니까?\n이어서 작업하려면 '취소'를 누르시기 바랍니다.";

  /** meta·savedMeta: { title, tagsInput, description }. savedMeta는 마지막으로 저장·불러온 값(없으면 빈 값).
   *  isBusy: 녹음·업로드·저장·불러오기 중 — 이때 비우면 작업이 깨지므로 화면만 엽니다. */
  constructor({ isBusy = false, isEditorDirty = false, meta = {}, savedMeta = null, hasCover = false, hasScript = false }) {
    this.isBusy = isBusy;
    this.hasUnsavedWork = isEditorDirty || hasCover || hasScript || NewContentStart.#isMetaChanged(meta, savedMeta || {});
    Object.freeze(this);
  }

  static #isMetaChanged(meta, saved) {
    return ["title", "tagsInput", "description"].some((key) => (meta[key] || "").trim() !== (saved[key] || "").trim());
  }

  /** ask(문구) → 비워도 되면 true. */
  canClear(ask) {
    if (this.isBusy) return false;
    return !this.hasUnsavedWork || ask(NewContentStart.CONFIRM);
  }
}
