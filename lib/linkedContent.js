// 서버 전용 — "링크로 들어온" 콘텐츠 하나 읽기.
// 비공개 콘텐츠는 목록(메인·묵상 콘텐츠·채널)에는 나오지 않지만, 링크(주소)를 아는 사람은 들을 수 있어야 합니다.
// DB 규칙(0023)은 비공개 콘텐츠를 운영자에게만 보여 주므로, 콘텐츠 id 하나로 콕 집어 읽을 때만 서버 전용 키로
// 읽습니다(목록은 여전히 DB 규칙대로). 비공개가 아닌 예약 콘텐츠는 공개 시각 전이면 링크로도 열리지 않습니다.
//
// 필요한 환경변수: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY(서버 전용 — 브라우저에 절대 노출 금지).
// 서버 키가 없으면 로그인 없는 연결로 읽습니다(그때는 공개된 콘텐츠만).

import { createClient } from "@supabase/supabase-js";
import { PublishSchedule } from "@/lib/publishing";

export class LinkedContentReader {
  static #ID = /^[0-9a-f-]{36}$/i;

  static #client() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return null;
    return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }

  /** 콘텐츠 행(audios) 하나 — 없거나 아직 예약 시각 전이면 null. 비공개는 그대로 돌려줍니다. */
  static async load(contentId) {
    if (!LinkedContentReader.#ID.test(String(contentId || ""))) return null;
    const client = LinkedContentReader.#client();
    if (!client) return null;
    const { data, error } = await client.from("audios").select("*").eq("id", contentId).maybeSingle();
    if (error || !data) return null;
    // 비공개는 링크로 들을 수 있어야 합니다 — 예약으로 만들었다가 비공개로 바꾸면 예약 시각이 남아 있으므로
    // 비공개면 시각을 따지지 않습니다. 비공개가 아닌 "예약 중"(공개 시각 전)만 링크로도 막습니다.
    if (!data.is_private && !PublishSchedule.isLive({ publishAt: data.publish_at, isPrivate: false })) return null;
    return data;
  }

  /** 화면에 넘길 때 빼는 값 — 다시 편집용 목소리 파일·편집 설정은 운영자만 씁니다. */
  static publicFields(row) {
    if (!row) return null;
    const { voice_url: _voice, edit_settings: _settings, ...rest } = row;
    return rest;
  }
}
