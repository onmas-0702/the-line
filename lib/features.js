// 기능 관리 — THE LINE에서는 숨겨 두지만 다른 플랫폼에서는 쓸 수 있는 기능과, 메뉴에 보일 항목을 한곳에서 정합니다.
//   FeatureKey                — 스위치 이름(코드에서는 이 이름으로만 부릅니다)
//   FeatureSwitch             — 스위치 하나의 설명(이름·하는 일·기본값·종류)
//   FeatureCatalog            — 등록된 모든 스위치. 새 기능은 여기에 하나 더하면 관리자 화면에 저절로 나옵니다.
//   FeatureSettings           — 지금 켜져 있는 상태(불변). 화면은 useFeatures(), 서버는 ServerFeatures.current()로 받습니다.
//   FeatureSettingsRepository — DB(platform_features, 0030) 읽기·저장
//   FeatureAdminApi           — 관리자 화면에서 서버로 저장 요청
// 끈 기능은 화면에서만 숨기고 코드·저장된 데이터는 그대로 둡니다.
// 서버·클라이언트 양쪽에서 쓰므로 "use client"를 붙이지 않습니다.

import { SupabaseRepository } from "@/lib/supabaseRepository";

export const FeatureKey = Object.freeze({
  COMMENT_MODERATION: "comment_moderation",
  OPEN_CHAT: "open_chat",
  MEMBER_GALLERY: "member_gallery",
  MEMBERSHIP_PAYMENT: "membership_payment",
  MENU_EBOOK: "menu_ebook",
  MENU_LECTURE: "menu_lecture",
  MENU_STORE: "menu_store",
  MENU_MISSION_NEWS: "menu_mission_news",
  MENU_NOTICE: "menu_notice",
  MENU_TECH_SUPPORT: "menu_tech_support",
});

export class FeatureSwitch {
  static Kind = Object.freeze({ FEATURE: "feature", MENU: "menu" });

  /** note: 켤 때 알아 둘 점. confirmOn: 켜기 전에 한 번 더 묻는 말(결제처럼 조심할 기능). */
  constructor({ key, kind, label, description = "", note = "", confirmOn = "", defaultOn = false }) {
    Object.assign(this, { key, kind, label, description, note, confirmOn, defaultOn });
    Object.freeze(this);
  }

  /** 상태를 글자로 — 기능은 켜짐·꺼짐, 메뉴는 보임·숨김. */
  stateLabel(isOn) {
    if (this.kind === FeatureSwitch.Kind.MENU) return isOn ? "보임" : "숨김";
    return isOn ? "켜짐" : "꺼짐";
  }
}

export class FeatureCatalog {
  static #feature(key, props) {
    return new FeatureSwitch({ key, kind: FeatureSwitch.Kind.FEATURE, ...props });
  }

  static #menu(key, label) {
    return new FeatureSwitch({ key, kind: FeatureSwitch.Kind.MENU, label, defaultOn: true });
  }

  static ALL = Object.freeze([
    FeatureCatalog.#feature(FeatureKey.COMMENT_MODERATION, {
      label: "댓글 신고·차단",
      description: "댓글 옆 ⋯ 메뉴, 계정의 '차단한 사람', 관리자 모드의 '신고' 탭, 고객지원 안내가 함께 나옵니다.",
      note: "켜면 이용약관 제7조에도 신고·차단 안내를 다시 넣어 주시기 바랍니다.",
    }),
    FeatureCatalog.#feature(FeatureKey.OPEN_CHAT, {
      label: "카카오톡 오픈채팅",
      description: "마이 페이지의 '오픈채팅 참여', 관리자 모드 공지 탭의 링크 설정, 멤버십 혜택 문구가 함께 나옵니다.",
      note: "켠 다음 관리자 모드 → 공지·오픈채팅에서 링크를 등록해 주시기 바랍니다.",
    }),
    FeatureCatalog.#feature(FeatureKey.MEMBER_GALLERY, {
      label: "이미지 갤러리 공개",
      description: "메뉴에 '이미지 갤러리'가 생기고 누구나 볼 수 있습니다. 이미지 받기는 멤버십 회원만 할 수 있습니다.",
      note: "꺼 두면 지금처럼 관리자만 볼 수 있습니다.",
    }),
    FeatureCatalog.#feature(FeatureKey.MEMBERSHIP_PAYMENT, {
      label: "멤버십 결제",
      description: "멤버십 가입 화면의 '(준비중)'이 사라지고 실제 카드 결제를 받습니다.",
      note: "꺼도 이미 가입한 회원의 정기결제·해지·환불은 그대로 이어집니다.",
      confirmOn: "멤버십 결제를 켜시겠습니까? 켜는 순간부터 회원이 카드로 결제할 수 있습니다.",
    }),
    FeatureCatalog.#menu(FeatureKey.MENU_EBOOK, "전자서적(준비중)"),
    FeatureCatalog.#menu(FeatureKey.MENU_LECTURE, "온라인 강의(준비중)"),
    FeatureCatalog.#menu(FeatureKey.MENU_STORE, "THE LINE 스토어(준비중)"),
    FeatureCatalog.#menu(FeatureKey.MENU_MISSION_NEWS, "선교소식(준비중)"),
    FeatureCatalog.#menu(FeatureKey.MENU_NOTICE, "공지사항"),
    FeatureCatalog.#menu(FeatureKey.MENU_TECH_SUPPORT, "플랫폼 제작 문의"),
  ]);

  static find(key) {
    return FeatureCatalog.ALL.find((item) => item.key === key) || null;
  }

  static ofKind(kind) {
    return FeatureCatalog.ALL.filter((item) => item.kind === kind);
  }
}

/** 지금 켜져 있는 상태(불변). 저장된 값이 없는 스위치는 기본값을 씁니다. */
export class FeatureSettings {
  #states;

  constructor(saved = {}) {
    this.#states = Object.freeze(
      Object.fromEntries(
        FeatureCatalog.ALL.map((item) => [item.key, typeof saved[item.key] === "boolean" ? saved[item.key] : item.defaultOn])
      )
    );
    Object.freeze(this);
  }

  static fromRows(rows) {
    return new FeatureSettings(Object.fromEntries((rows || []).map((row) => [row.key, row.is_on])));
  }

  isOn(key) {
    return this.#states[key] === true;
  }

  /** 스위치가 없는 항목(switchKey: null)은 늘 보입니다. */
  allows(item) {
    return !item.switchKey || this.isOn(item.switchKey);
  }

  with(key, isOn) {
    return new FeatureSettings({ ...this.#states, [key]: isOn });
  }

  /** 서버 → 클라이언트로 넘길 평범한 객체. */
  toJSON() {
    return { ...this.#states };
  }
}

export class FeatureSettingsRepository extends SupabaseRepository {
  static TABLE = "platform_features";

  /** → { ok, settings }. 읽지 못하면(표가 아직 없음 포함) ok: false와 기본값. */
  async load() {
    if (!this.configured) return this.notConfigured({ settings: new FeatureSettings() });
    const { data, error } = await this.client.from(FeatureSettingsRepository.TABLE).select("key, is_on");
    if (error) return SupabaseRepository.fail(error.message, { settings: new FeatureSettings() });
    return SupabaseRepository.ok({ settings: FeatureSettings.fromRows(data) });
  }

  /** 스위치 하나 저장 — 서버 키로만 됩니다(표의 쓰기 권한이 서버에만 있음). */
  async save(key, isOn) {
    if (!this.configured) return this.notConfigured();
    const { error } = await this.client
      .from(FeatureSettingsRepository.TABLE)
      .upsert({ key, is_on: isOn, updated_at: new Date().toISOString() }, { onConflict: "key" });
    return error ? SupabaseRepository.fail(error.message) : SupabaseRepository.ok();
  }
}

export class FeatureAdminApi {
  static PATH = "/api/admin/features";

  /** → { ok } | { ok: false, message } */
  static async set(key, isOn) {
    try {
      const response = await fetch(FeatureAdminApi.PATH, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, isOn }),
      });
      const body = await response.json().catch(() => ({}));
      if (response.ok && body.ok) return { ok: true };
      return { ok: false, message: body.message || "저장하지 못했습니다. 잠시 뒤 다시 시도해 주시기 바랍니다." };
    } catch {
      return { ok: false, message: "연결이 끊겼습니다. 잠시 뒤 다시 시도해 주시기 바랍니다." };
    }
  }
}
