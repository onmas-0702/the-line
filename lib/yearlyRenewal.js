// 연간 멤버십 재결제 규칙 — 화면·서버·약관이 함께 씁니다.
//   · 이용 종료일 30일 전부터 재결제할 수 있습니다.
//   · 새 1년은 지금 이용 기간이 끝난 뒤부터 이어집니다(남은 기간을 잃지 않음).
//   · 새 이용 기간이 시작되기 전에는 재결제한 금액을 전액 환불합니다.
// 재결제하면 종료일이 1년 뒤로 밀려 다시 "30일 전"이 아니게 되므로, 두 번 결제되지 않습니다.

export class YearlyRenewal {
  static OPEN_DAYS = 30;
  static #DAY_MS = 24 * 60 * 60 * 1000;

  /** 약관·고객지원·결제 안내에 쓰는 문구 */
  static GUIDE = `연간 멤버십은 이용 종료일 ${YearlyRenewal.OPEN_DAYS}일 전부터 재결제할 수 있으며, 새 이용 기간 1년은 기존 이용 기간이 끝난 뒤부터 이어집니다.`;
  static REFUND = "재결제한 연간 멤버십은 새 이용 기간이 시작되기 전에 환불을 요청하면 재결제한 금액을 전액 환불합니다.";

  /** 재결제가 열리는 때 */
  static opensAt(periodEnd) {
    return new Date(new Date(periodEnd).getTime() - YearlyRenewal.OPEN_DAYS * YearlyRenewal.#DAY_MS);
  }

  /** summary: MembershipSummary — 이용 중인 연간 1회 결제 회원이고, 종료일이 30일 안으로 남았을 때. */
  static isOpenFor(summary, now = new Date()) {
    return YearlyRenewal.appliesTo(summary) && now >= YearlyRenewal.opensAt(summary.periodEnd);
  }

  /** 재결제 대상(연간 1회 결제로 이용 중)인지 — 체험 멤버십·월간 정기결제는 아님. */
  static appliesTo(summary) {
    return summary.isActive && summary.isYearly && !summary.isTrial && !summary.autoRenew && Boolean(summary.periodEnd);
  }
}
