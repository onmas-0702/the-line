// 서버 전용 — 기능 설정 읽기(모든 화면)와 바꾸기(관리자).
//   ServerFeatures      — 이 요청에서 쓸 기능 설정
//   FeatureAdminService — 관리자 화면의 저장. 권한은 부르는 쪽이 AdminGuard로 먼저 확인합니다.

import { cache } from "react";
import { FeatureCatalog, FeatureKey, FeatureSettingsRepository } from "@/lib/features";
import { InicisConfig } from "@/lib/inicis";
import { ServiceClient } from "@/lib/serviceClient";

export class ServerFeatures {
  /** { ok, settings } — 같은 요청 안에서는 한 번만 읽습니다(React cache). */
  static load = cache(() => new FeatureSettingsRepository().load());

  static async current() {
    return (await ServerFeatures.load()).settings;
  }
}

export class FeatureAdminService {
  constructor(client = ServiceClient.create()) {
    this.repo = new FeatureSettingsRepository({ client, configured: Boolean(client) });
  }

  /** 아직 켤 수 없는 스위치와 그 이유 { [key]: 이유 }. */
  static blockedReasons() {
    const reasons = {};
    const hasProvider = Boolean(process.env.NEXT_PUBLIC_PAYMENT_PROVIDER);
    if (!hasProvider || !(InicisConfig.isConfigured || InicisConfig.isOneTimeConfigured)) {
      reasons[FeatureKey.MEMBERSHIP_PAYMENT] = "카드 결제(KG이니시스) 계약 정보가 아직 등록되지 않아 켤 수 없습니다.";
    } else if (InicisConfig.isTest) {
      reasons[FeatureKey.MEMBERSHIP_PAYMENT] = "카드 결제가 아직 시험용으로 연결되어 있어 켤 수 없습니다.";
    }
    return reasons;
  }

  /** → { ok } | { ok: false, status, message } */
  async set(key, isOn) {
    if (!FeatureCatalog.find(key) || typeof isOn !== "boolean") return { ok: false, status: 400, message: "알 수 없는 요청입니다." };
    const blocked = isOn && FeatureAdminService.blockedReasons()[key];
    if (blocked) return { ok: false, status: 409, message: blocked };
    const result = await this.repo.save(key, isOn);
    if (result.ok) return { ok: true };
    console.error("[features] 저장 실패:", result.reason);
    return { ok: false, status: 500, message: "저장하지 못했습니다. DB에 기능 관리 표(0030)가 있는지 확인해 주시기 바랍니다." };
  }
}
