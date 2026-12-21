import { NextResponse } from "next/server";
import { LinkedContentReader } from "@/lib/linkedContent";

// 링크로 들어온 콘텐츠 하나(비공개 포함, 예약 시각 전은 제외) — 콘텐츠 화면이 목록에서 못 찾았을 때 부릅니다.
export async function GET(_request, { params }) {
  const { contentId } = await params;
  const row = LinkedContentReader.publicFields(await LinkedContentReader.load(contentId));
  if (!row) return NextResponse.json({ row: null }, { status: 404, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ row }, { headers: { "Cache-Control": "no-store" } });
}
