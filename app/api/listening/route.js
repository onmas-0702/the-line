import { ListeningReport } from "@/lib/listeningMeter";
import { ServiceClient } from "@/lib/serviceClient";

// 들은 시간 기록 — 재생기를 따라가는 ListeningMeter가 보냅니다(관리자 모드 > 통계, 0034).
// 로그인하지 않은 사람도 들을 수 있어서 누구나 보낼 수 있고, 값은 ListeningReport.parse가 확인합니다.
export async function POST(request) {
  const report = ListeningReport.parse(await request.text().catch(() => ""));
  if (!report) return new Response(null, { status: 400 });
  const client = ServiceClient.create();
  if (!client) return new Response(null, { status: 503 });
  const { error } = await client.rpc("record_audio_listen", {
    target_audio: report.audioId,
    device: report.deviceId,
    heard_seconds: report.seconds,
    is_finished: report.finished,
  });
  if (error) console.error("[listening] 저장 실패:", error.message);
  return new Response(null, { status: error ? 500 : 204 });
}
