import { NextResponse } from "next/server";
import { AuthPaths, AuthService, EmailLink, SafeRedirect } from "@/lib/auth";
import { ServerSupabase } from "@/lib/supabaseServer";

// 이메일 인증 링크·소셜 로그인·비밀번호 재설정 메일에서 돌아오는 곳.
// - 메일 링크: ?token_hash=&type= 를 확인해 로그인 세션(쿠키)으로 바꿉니다.
// - 소셜 로그인 등: ?code= 를 세션으로 바꿉니다.
// 그다음 ?next= 주소로 보냅니다.
export async function GET(request) {
  const url = new URL(request.url);
  const link = new EmailLink(url.searchParams);
  const next = link.isPresent ? link.next : SafeRedirect.path(url.searchParams.get("next"));
  const providerError = url.searchParams.get("error_description");

  const client = await ServerSupabase.create();
  const auth = new AuthService({ client, configured: Boolean(client) });
  const result = providerError
    ? { ok: false, reason: providerError }
    : link.isPresent
      ? await auth.verifyEmailLink(link.tokenHash, link.type)
      : await auth.exchangeCode(url.searchParams.get("code"));

  if (!result.ok) {
    const loginUrl = new URL(AuthPaths.login(next), url.origin);
    loginUrl.searchParams.set("error", "인증 링크가 만료됐거나 잘못됐습니다. 다시 시도해 주시기 바랍니다.");
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.redirect(new URL(next, url.origin));
}
