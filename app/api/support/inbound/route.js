import { NextResponse } from "next/server";
import { SupportMailForwarder } from "@/lib/supportMail";

// Resend 웹훅(inbox.email.received) — support@로 온 문의를 운영자의 개인메일로 전달합니다(lib/supportMail.js).
// 실패(5xx)로 답하면 Resend가 시간 간격을 두고 다시 보내 줍니다.
export async function POST(request) {
  const forwarder = new SupportMailForwarder();
  if (!forwarder.isReady) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const body = await request.text();
  if (!forwarder.verify({ headers: request.headers, body })) {
    return NextResponse.json({ error: "invalid_signature" }, { status: 401 });
  }

  try {
    return NextResponse.json({ result: await forwarder.handle(JSON.parse(body)) });
  } catch (error) {
    console.error("[support-mail] 전달 실패:", error.message);
    return NextResponse.json({ error: "forward_failed" }, { status: 500 });
  }
}
