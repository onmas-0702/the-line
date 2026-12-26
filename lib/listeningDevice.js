// 듣는 기기의 번호 — 같은 기기가 여러 번 들어도 청취수를 한 번만 세기 위한 무작위 값입니다.
// 브라우저 저장소에 한 번 만들어 두고 계속 씁니다(이름·회원 정보와 연결하지 않음).
// 저장소를 못 쓰는 환경(사생활 보호 모드 등)에서는 이번 방문 동안만 같은 번호를 씁니다.

import { SupabaseRepository } from "@/lib/supabaseRepository";

export class ListeningDevice {
  static #KEY = "the-line:listening-device-v1";
  static #visitId = null;

  static id() {
    if (ListeningDevice.#visitId) return ListeningDevice.#visitId;
    ListeningDevice.#visitId = ListeningDevice.#saved() || ListeningDevice.#create();
    return ListeningDevice.#visitId;
  }

  static #saved() {
    try {
      return window.localStorage.getItem(ListeningDevice.#KEY);
    } catch {
      return null;
    }
  }

  static #create() {
    const id = SupabaseRepository.randomId();
    try {
      window.localStorage.setItem(ListeningDevice.#KEY, id);
    } catch {
      // 저장 불가 — 이번 방문 동안만 기억합니다.
    }
    return id;
  }
}
