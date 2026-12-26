"use client";

// 공지 쓰기·고치기·고정·지우기(게시판 형태와 메인 페이지 팝업 형태) — 스튜디오의 공지 탭과 운영자의 마이 페이지 '공지 작성'이 함께 씁니다.
// repo: 그 채널로 한정된 NoticeRepository

import { useEffect, useRef, useState } from "react";
import { Pencil, Pin, PinOff, Trash2 } from "lucide-react";
import { NoticePopupCard } from "@/components/community/NoticePopupDialog";
import { useViewer } from "@/components/ViewerProvider";
import { NoticeAudience, NoticeDisplay, NoticeDraft, PopupPeriod } from "@/lib/community";

const INPUT = "w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-night-600";

/** 공지 종류 고르기 — 일반 공지 · 회원 전용. */
function AudienceSelect({ value, onChange, label }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs text-stone-700 outline-none focus:border-night-600"
    >
      {NoticeAudience.OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

/** 공지 형태 고르기 — 게시판 · 팝업. */
function DisplayPicker({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="공지 형태" className="flex gap-1 rounded-full bg-stone-100 p-1 text-sm">
      {NoticeDisplay.OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          onClick={() => onChange(option.value)}
          className={`flex-1 rounded-full py-1.5 transition ${value === option.value ? "bg-white font-medium text-stone-900 shadow-sm" : "text-stone-500"}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** 글자 수 — 넘치면 빨갛게. */
function LengthCount({ text, max }) {
  const length = text.trim().length;
  return <p className={`text-right text-xs tabular-nums ${length > max ? "text-red-600" : "text-stone-400"}`}>{length} / {max}자</p>;
}

export default function NoticeEditor({ repo, showHeading = true }) {
  const viewer = useViewer();
  const [notices, setNotices] = useState([]);
  const [draft, setDraft] = useState(new NoticeDraft());
  const [editingId, setEditingId] = useState(null); // 고치는 중인 공지(없으면 새 공지)
  const [message, setMessage] = useState("");
  const formRef = useRef(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    repo.list().then((result) => {
      if (!cancelled) setNotices(result.notices);
    });
    return () => {
      cancelled = true;
    };
  }, [repo]);

  async function submit() {
    setBusy(true);
    setMessage("");
    const result = editingId
      ? await repo.update(editingId, draft)
      : await repo.add(draft, { authorId: viewer.isPreviewAdmin ? null : viewer.userId });
    setBusy(false);
    if (!result.ok) return setMessage(result.reason);
    setNotices((prev) =>
      (editingId ? prev.map((n) => (n.id === editingId ? result.notice : n)) : [result.notice, ...prev]).sort(
        (a, b) => Number(b.isPinned) - Number(a.isPinned)
      )
    );
    setMessage(`${editingId ? "공지를 고쳤습니다." : "공지를 올렸습니다."} ${draft.place}`);
    setDraft(new NoticeDraft());
    setEditingId(null);
  }

  function edit(notice) {
    setMessage("");
    setDraft(new NoticeDraft(notice));
    setEditingId(notice.id);
    formRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  function cancelEdit() {
    setMessage("");
    setDraft(new NoticeDraft());
    setEditingId(null);
  }

  async function change(notice, patch) {
    setMessage("");
    const result = await repo.update(notice.id, new NoticeDraft({ ...notice, ...patch }));
    if (!result.ok) return setMessage(result.reason);
    setNotices((prev) => prev.map((n) => (n.id === notice.id ? result.notice : n)));
  }

  async function remove(notice) {
    if (!window.confirm(`"${notice.title}" 공지를 지우시겠습니까?`)) return;
    const result = await repo.remove(notice.id);
    if (!result.ok) return setMessage(result.reason);
    setNotices((prev) => prev.filter((n) => n.id !== notice.id));
    if (editingId === notice.id) cancelEdit();
  }

  return (
    <section>
      {showHeading && (
        <>
          <h2 className="text-base font-semibold text-stone-900">운영자 공지</h2>
          <p className="mt-1 text-sm text-stone-500">게시판 공지는 공지사항 페이지(회원 전용은 마이 페이지)에, 팝업 공지는 메인 페이지에 보입니다.</p>
        </>
      )}
      <div ref={formRef} className="mt-3 space-y-2 rounded-2xl border border-stone-200 bg-white p-4">
        <DisplayPicker value={draft.display} onChange={(display) => setDraft(draft.with({ display }))} />
        <input
          value={draft.title}
          onChange={(e) => setDraft(draft.with({ title: e.target.value }))}
          maxLength={draft.limits.titleMax}
          placeholder={draft.isPopup ? `제목(${draft.limits.titleMax}자까지)` : "제목"}
          className={INPUT}
        />
        <textarea
          value={draft.body}
          onChange={(e) => setDraft(draft.with({ body: e.target.value }))}
          maxLength={draft.limits.bodyMax}
          rows={draft.isPopup ? 3 : 8}
          placeholder={draft.isPopup ? `내용 — 한두 문장으로 간단하게(${draft.limits.bodyMax}자, ${draft.limits.maxLines}줄까지)` : "내용"}
          className={INPUT}
        />
        {draft.isPopup && <LengthCount text={draft.body} max={draft.limits.bodyMax} />}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {draft.isPopup ? (
            <label className="flex items-center gap-1.5 text-xs text-stone-600">
              종료일
              <input
                type="date"
                value={draft.popupUntil}
                min={PopupPeriod.today()}
                onChange={(e) => setDraft(draft.with({ popupUntil: e.target.value }))}
                className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs text-stone-700 outline-none focus:border-night-600"
              />
            </label>
          ) : (
            <>
              <AudienceSelect value={draft.audience} onChange={(audience) => setDraft(draft.with({ audience }))} label="공지 종류" />
              <label className="flex items-center gap-1.5 text-xs text-stone-600">
                <input type="checkbox" checked={draft.isPinned} onChange={(e) => setDraft(draft.with({ isPinned: e.target.checked }))} className="accent-night-700" />
                맨 위에 고정
              </label>
            </>
          )}
          <span className="flex items-center gap-2">
            {editingId && (
              <button type="button" onClick={cancelEdit} className="rounded-full border border-stone-300 px-4 py-1.5 text-sm text-stone-600">
                취소
              </button>
            )}
            <button
              type="button"
              onClick={submit}
              disabled={busy}
              className="rounded-full bg-night-700 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-night-800 disabled:opacity-60"
            >
              {busy ? "저장하는 중…" : editingId ? "고친 내용 저장" : draft.isPopup ? "팝업 올리기" : "공지 올리기"}
            </button>
          </span>
        </div>
        <p className="text-xs text-stone-500">{draft.place}</p>
        {draft.isPopup && (draft.title.trim() || draft.body.trim()) && (
          <div className="flex justify-center rounded-xl bg-stone-200 px-4 py-6" aria-label="팝업 미리보기">
            <NoticePopupCard title={draft.title} body={draft.body.trim()} />
          </div>
        )}
        {message && <p className="text-xs text-stone-600">{message}</p>}
      </div>

      {notices.length > 0 && (
        <ul className="mt-3 divide-y divide-stone-100 overflow-hidden rounded-2xl border border-stone-200 bg-white">
          {notices.map((notice) => (
            <li key={notice.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="min-w-0">
                <span className="flex items-center gap-1 truncate text-sm text-stone-800">
                  {notice.isPinned && <Pin size={12} className="shrink-0 text-night-700" />} {notice.title}
                </span>
                <span className="text-xs text-stone-400">
                  {notice.dateLabel}
                  {notice.isPopup && ` · 팝업 ${notice.popupLabel}`}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-stone-400">
                {!notice.isPopup && (
                  <>
                    <AudienceSelect value={notice.audience} onChange={(audience) => change(notice, { audience })} label={`"${notice.title}" 공지 종류`} />
                    <button type="button" onClick={() => change(notice, { isPinned: !notice.isPinned })} className="p-1 hover:text-stone-700" aria-label={notice.isPinned ? "고정 풀기" : "고정"}>
                      {notice.isPinned ? <PinOff size={14} /> : <Pin size={14} />}
                    </button>
                  </>
                )}
                <button type="button" onClick={() => edit(notice)} className="p-1 hover:text-stone-700" aria-label="고치기">
                  <Pencil size={14} />
                </button>
                <button type="button" onClick={() => remove(notice)} className="p-1 hover:text-red-600" aria-label="지우기">
                  <Trash2 size={14} />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
