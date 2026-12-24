import { NextResponse } from "next/server";
import { FeatureAdminService } from "@/lib/featuresServer";
import { AdminGuard } from "@/lib/memberAdminServer";

// 관리자 페이지 > 기능 관리 — 스위치 하나 바꾸기. body: { key, isOn }. 운영사 채널 소유자만(AdminGuard).
export async function POST(request) {
  const guard = await AdminGuard.check();
  if (!guard.allowed) return NextResponse.json({ ok: false, message: "관리자만 할 수 있습니다." }, { status: 403 });
  const body = await request.json().catch(() => null);
  const { status = 200, ...result } = await new FeatureAdminService().set(body?.key, body?.isOn);
  return NextResponse.json(result, { status });
}
