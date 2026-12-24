import { NextResponse } from "next/server";
import { AdminGuard, MemberAdminService } from "@/lib/memberAdminServer";

// 관리자 페이지 > 회원 관리 — 회원 한 명 정지·정지 풀기·체험 멤버십.
// body: { action: "suspend" | "unsuspend" | "grant_trial" | "revoke_trial", reason?, hideComments?, days? }
export async function POST(request, { params }) {
  const guard = await AdminGuard.check();
  if (!guard.allowed) return NextResponse.json({ ok: false, message: "관리자만 할 수 있습니다." }, { status: 403 });
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const service = new MemberAdminService();
  try {
    if (body.action === "suspend") {
      const reason = String(body.reason || "").trim();
      if (!reason) return NextResponse.json({ ok: false, message: "정지 사유를 적어 주시기 바랍니다." }, { status: 400 });
      const result = await service.suspend(id, { reason, hideComments: Boolean(body.hideComments), byUserId: guard.viewer.userId });
      return NextResponse.json({ ok: true, member: result.member?.toJSON(), note: result.note });
    }
    if (body.action === "unsuspend") {
      const result = await service.unsuspend(id);
      return NextResponse.json({ ok: true, member: result.member?.toJSON(), note: result.note });
    }
    if (body.action === "grant_trial") {
      const result = await service.grantTrial(id, { days: Number(body.days), byUserId: guard.viewer.userId });
      return NextResponse.json({ ok: true, member: result.member?.toJSON() });
    }
    if (body.action === "revoke_trial") {
      const result = await service.revokeTrial(id);
      return NextResponse.json({ ok: true, member: result.member?.toJSON() });
    }
    return NextResponse.json({ ok: false, message: "알 수 없는 요청입니다." }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ ok: false, message: MemberAdminService.messageFor(error) }, { status: 400 });
  }
}
