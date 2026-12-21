"use client";

// 목록에 없는 콘텐츠(비공개 — 링크로만 들을 수 있음)를 주소의 id로 한 번 불러옵니다.
// 목록에서 찾았으면(found) 부르지 않습니다. → { item, isLoading }

import { useEffect, useState } from "react";
import { AudioMapper } from "@/lib/mappers";

export function useLinkedContent(contentId, { found, ready }) {
  const [state, setState] = useState({ id: null, item: null, isLoading: false });

  useEffect(() => {
    if (found || !ready || !contentId) return undefined;
    let cancelled = false;
    const timer = setTimeout(() => {
      setState({ id: contentId, item: null, isLoading: true });
      fetch(`/api/content/${encodeURIComponent(contentId)}`, { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : { row: null }))
        .catch(() => ({ row: null }))
        .then(({ row }) => {
          if (!cancelled) setState({ id: contentId, item: row ? AudioMapper.fromRow(row) : null, isLoading: false });
        });
    }, 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [contentId, found, ready]);

  const current = state.id === contentId ? state : { item: null, isLoading: !found && ready };
  return { item: current.item, isLoading: current.isLoading };
}
