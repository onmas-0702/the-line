// 서버 전용 — 지금 요청한 사람의 로그인 세션으로 공지를 읽습니다(볼 수 있는 공지만 DB가 내려 줍니다).

import { cache } from "react";
import { NoticeRepository } from "@/lib/community";
import { ServerSupabase } from "@/lib/supabaseServer";

export class NoticeReader {
  static async #repository() {
    const client = await ServerSupabase.create();
    return new NoticeRepository({ client, configured: Boolean(client) });
  }

  static async page(page) {
    return (await NoticeReader.#repository()).page(page);
  }

  /** 제목(metadata)과 본문이 같은 요청에서 한 번만 읽도록 묶습니다. */
  static read = cache(async (id) => (await NoticeReader.#repository()).read(id));
}
