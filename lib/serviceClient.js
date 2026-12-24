// 서버 전용 — SUPABASE_SERVICE_ROLE_KEY(모든 데이터를 다루는 서버 키)로 만든 Supabase 클라이언트.
// 라우트 핸들러·서버 컴포넌트에서만 import하세요(브라우저에 절대 노출 금지).

import { createClient } from "@supabase/supabase-js";
import { SupabaseConfig } from "@/lib/supabaseClient";

export class ServiceClient {
  /** 서버 키가 없으면 null. */
  static create() {
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
    if (!SupabaseConfig.isConfigured || !key) return null;
    return createClient(SupabaseConfig.URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }
}
