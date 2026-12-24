// 플랫폼 유료 구독(월 5천·연 5만). 수익은 전부 플랫폼 것이고(정산 없음), 구독 행의
// channel_id(범위)는 나중에 채널별 구독을 열 때를 위해 비워 둡니다(0015 마이그레이션).
//
//   Plan / PlanRepository        — 판매 중인 요금제
//   PaymentGateway               — 결제대행사(PG) 연결의 공통 틀. 화면은 이 틀만 씁니다.
//     · PendingPaymentGateway    — 결제 준비 중(기본값)
//     · InicisLinkPaymentGateway — KG이니시스 상점관리자에서 만든 "결제 링크"로 보내는 임시 방식.
//                                  1회 결제라 자동 갱신이 아니고, 결제 확인 후 운영자가 멤버십을
//                                  직접 지급합니다(docs의 SQL). 정기결제(빌링) 정식 연동은 이 자리에
//                                  InicisBillingGateway 같은 하위 클래스를 추가하면 됩니다.
//   SubscriptionTerms            — 결제 전에 꼭 보여줘야 하는 안내(자동갱신·해지·환불)
//
// 구독 행(member_subscriptions)은 브라우저에서 쓸 수 없습니다 — PG 결제 완료 웹훅을 받는
// 서버(service role)나, 운영자가 SQL로 직접 지급할 때만 만들어집니다(docs 참고).

import { AccessPolicy } from "@/lib/access";
import { FeatureKey } from "@/lib/features";
import { SupabaseRepository } from "@/lib/supabaseRepository";
import { YearlyRenewal } from "@/lib/yearlyRenewal";

export class SubscriptionPaths {
  static PRICING = "/pricing";
  /** 멤버십 상태·결제 내역·해지 — 마이 페이지의 "멤버십" 메뉴(lib/myPage.js). */
  static MANAGE = "/mypage/membership";
}

/** 유료 구독을 화면에서는 "멤버십"이라고 부릅니다. 이름과 "누구에게 권할지"를 한곳에서 정합니다.
 *  채널이 하나뿐인 지금은 채널마다가 아니라 플랫폼 메인에서 바로 멤버십에 가입합니다(2026-11 결정). */
export class MembershipOffer {
  static LABEL = "멤버십";
  static JOIN_LABEL = "멤버십 가입";
  static RENEW_LABEL = "연간 멤버십 재결제";
  static PENDING_LABEL = "(준비중)";
  static MANAGE_LABEL = "멤버십 관리·해지";
  static ACTIVE_LABEL = "멤버십 이용 중";
  /** 멤버십 회원에게 "멤버십 참여하기"·"멤버십 가입" 대신 보여 주는 금색 하트 표시의 문구. */
  static MEMBER_LABEL = "멤버십 회원";
  static PATH = SubscriptionPaths.PRICING;
  /** 멤버십 회원이 받는 것 — 약관·환불정책·고객지원·회원 안내·결제 안내가 모두 이 문구를 씁니다. */
  static BENEFIT = "정보와 공지, 재정보고";
  /** 해지하러 가는 길 — 약관·환불정책·고객지원·결제 안내가 모두 이 문구를 씁니다("…에서 언제든 해지할 수 있습니다"). */
  static MANAGE_GUIDE = `로그인한 뒤 화면 상단의 '${MembershipOffer.MEMBER_LABEL}' 버튼을 누르고 '${MembershipOffer.LABEL}' 메뉴에서, 또는 전체 메뉴(☰)의 '${MembershipOffer.MANAGE_LABEL}'에서`;

  /** 멤버십을 권할 사람 — 아직 구독자가 아니고, 채널 운영자도 아닌 사람(방문자·무료회원). */
  static shouldOffer(viewer) {
    return !AccessPolicy.hasSubscriberAccess(viewer);
  }

  /** 이미 멤버십 회원인지 — 가입 버튼 대신 "멤버십 회원" 표시를 보여 줄 사람. */
  static isMember(viewer) {
    return Boolean(viewer?.isSubscriber);
  }

  /** 관리자에게 보여 줄 "멤버십" 상태 문구 — 멤버십 없이 모든 기능을 씁니다. */
  static ADMIN_LABEL = "관리자 · 모든 기능 이용";
}

export class Plan {
  static Kind = Object.freeze({ MEMBERSHIP: "membership", STUDIO: "studio" });
  static Interval = Object.freeze({ MONTH: "month", YEAR: "year" });

  constructor({ code, name, kind, priceKrw, interval, description = "" }) {
    Object.assign(this, { code, name, kind, priceKrw, interval, description });
    Object.freeze(this);
  }

  static fromRow(row) {
    return new Plan({
      code: row.code,
      name: row.name,
      kind: row.kind || Plan.Kind.MEMBERSHIP,
      priceKrw: row.price_krw,
      interval: row.billing_interval,
      description: row.description || "",
    });
  }

  /** DB에 요금제가 아직 없을 때(마이그레이션 0015 적용 전) 보여줄 기본 구독 요금제. */
  static defaults() {
    return [
      new Plan({ code: "membership_monthly", name: "구독 (월간)", kind: "membership", priceKrw: 5000, interval: "month" }),
      new Plan({ code: "membership_yearly", name: "구독 (연간)", kind: "membership", priceKrw: 50000, interval: "year", description: "월간보다 두 달 무료" }),
    ];
  }

  get isYearly() {
    return this.interval === Plan.Interval.YEAR;
  }

  get priceLabel() {
    return `${this.priceKrw.toLocaleString("ko-KR")}원`;
  }

  get intervalLabel() {
    return this.isYearly ? "1년" : "1개월";
  }
}

export class PlanRepository extends SupabaseRepository {
  static TABLE = "plans";

  async listMembership() {
    if (!this.configured) return SupabaseRepository.ok({ plans: Plan.defaults() });
    const { data, error } = await this.client
      .from(PlanRepository.TABLE)
      .select("*")
      .eq("is_active", true)
      .eq("kind", Plan.Kind.MEMBERSHIP)
      .order("price_krw", { ascending: true });
    if (error || !data?.length) return SupabaseRepository.ok({ plans: Plan.defaults(), fallback: true });
    return SupabaseRepository.ok({ plans: data.map(Plan.fromRow) });
  }
}

/** 구독 상태를 사람이 읽는 말로. viewer.subscription({ planCode, status, currentPeriodEnd }) 기준. */
export class SubscriptionStatus {
  static #LABELS = {
    trialing: "체험 중",
    active: "구독 중",
    past_due: "결제 실패(재시도 중)",
    canceled: "해지됨",
    pending: "결제 대기",
  };

  constructor(subscription) {
    this.subscription = subscription || null;
    Object.freeze(this);
  }

  get label() {
    return this.subscription ? SubscriptionStatus.#LABELS[this.subscription.status] || this.subscription.status : "구독 안 함";
  }

  get periodEndLabel() {
    const end = this.subscription?.currentPeriodEnd;
    return end ? String(end).slice(0, 10).replaceAll("-", ".") : "";
  }
}

/** 결제대행사 연결의 공통 틀. 하위 클래스는 startCheckout만 구현하면 됩니다. */
export class PaymentGateway {
  get id() {
    throw new Error("PaymentGateway.id를 구현해야 합니다");
  }

  get isReady() {
    return false;
  }

  /** 결제를 아직 열지 않았는지 — 화면이 결제 부분을 "(준비중)"으로 표시합니다. */
  get isPending() {
    return false;
  }

  /** 카드를 등록해 자동으로 다시 결제되는지(정기결제). 결제 전 안내 문구가 이것에 맞춰 바뀝니다. */
  get isRecurring() {
    return true;
  }

  /** 정기결제(빌링) 등록 화면을 엽니다. 결과: { ok, reason } */
  async startCheckout({ plan, viewer, origin }) {
    throw new Error("PaymentGateway.startCheckout을 구현해야 합니다");
  }

  /** 기능 관리에서 멤버십 결제를 켰을 때만 결제를 받습니다. 방식은 환경변수 NEXT_PUBLIC_PAYMENT_PROVIDER로 고릅니다 — "inicis-link"면 KG이니시스 결제 링크,
   *  그 외(비어 있음 포함)는 결제 준비 중. */
  static current(features) {
    if (!features.isOn(FeatureKey.MEMBERSHIP_PAYMENT)) return new PendingPaymentGateway();
    if (process.env.NEXT_PUBLIC_PAYMENT_PROVIDER === "inicis-billing") return new InicisBillingGateway();
    if (process.env.NEXT_PUBLIC_PAYMENT_PROVIDER === "inicis-link") return new InicisLinkPaymentGateway();
    return new PendingPaymentGateway();
  }
}

/** 사업자등록·PG 계약 전 — 결제 대신 안내만 합니다. */
export class PendingPaymentGateway extends PaymentGateway {
  get id() {
    return "pending";
  }

  get isPending() {
    return true;
  }

  async startCheckout() {
    return SupabaseRepository.fail("카드 결제는 준비 중입니다. 정식으로 열리면 안내합니다.");
  }
}

/** KG이니시스 결제 링크(임시) — 상점관리자에서 요금제별로 만든 결제 링크로 보냅니다.
 *  링크는 환경변수로 넣습니다(배포 환경변수에 넣고 다시 배포):
 *    NEXT_PUBLIC_PAYMENT_PROVIDER=inicis-link
 *    NEXT_PUBLIC_INICIS_LINK_MEMBERSHIP_MONTHLY=https://…   (월간 5,000원 링크)
 *    NEXT_PUBLIC_INICIS_LINK_MEMBERSHIP_YEARLY=https://…    (연간 50,000원 링크)
 *  결제 결과가 사이트로 자동으로 돌아오지 않아서, 운영자가 이니시스 결제 내역을 보고 멤버십을
 *  직접 지급합니다. 결제자를 찾기 쉽도록 결제 창에 회원 이메일을 적어 달라고 안내합니다. */
export class InicisLinkPaymentGateway extends PaymentGateway {
  static LINKS = {
    membership_monthly: process.env.NEXT_PUBLIC_INICIS_LINK_MEMBERSHIP_MONTHLY || "",
    membership_yearly: process.env.NEXT_PUBLIC_INICIS_LINK_MEMBERSHIP_YEARLY || "",
  };

  get id() {
    return "inicis-link";
  }

  get isReady() {
    return Object.values(InicisLinkPaymentGateway.LINKS).some(Boolean);
  }

  get isRecurring() {
    return false;
  }

  linkFor(plan) {
    return InicisLinkPaymentGateway.LINKS[plan.code] || "";
  }

  async startCheckout({ plan }) {
    const url = this.linkFor(plan);
    if (!url) return SupabaseRepository.fail("이 요금제의 결제 링크를 준비하고 있습니다. 잠시 후 다시 시도하시기 바랍니다.");
    window.open(url, "_blank", "noopener");
    return SupabaseRepository.ok({
      notice: "KG이니시스 결제 창을 새 창으로 열었습니다. 결제를 마치면 운영자 확인 후 멤버십이 시작됩니다(보통 하루 안).",
    });
  }
}

/** KG이니시스 — 월간은 정기결제(빌링), 연간은 1회 결제(일반결제). 온마스에서 검증한 순서(0027, lib/inicis.js).
 *  [연간] 요금제를 고르면 미리 결제창(INIPayPro)과 주문을 준비해 두고(prepareOneTime), [가입하기]를 누르면 곧바로
 *         결제창을 엽니다(payOneTime — 기다렸다가 열면 브라우저가 팝업을 막음). 결과 주소에서 승인까지 끝나요.
 *  [월간] 정기결제(빌링):
 *   1. [가입하기]를 누르는 순간 빈 팝업을 엶(팝업 차단을 피하려고 누르기 안에서 바로)
 *   2. 서버가 주문을 만들고 카드 등록 창 값을 줌 → 그 팝업으로 이니시스 카드 등록 창(inilitepay)
 *   3. 카드 등록이 끝나면 팝업이 결과를 알리고 닫힘 → 여기서 가입 확정(첫 결제)을 한 번 부름 → 결과 화면
 *   팝업을 못 열면(휴대폰 등) 같은 창으로 카드 등록 창에 갔다가 /pricing/complete에서 가입 확정을 부릅니다.
 *  NEXT_PUBLIC_PAYMENT_PROVIDER=inicis-billing 이고 서버에 INICIS_* 키가 있어야 합니다. */
export class InicisBillingGateway extends PaymentGateway {
  static POPUP = "thelineInicisBilling";
  static MESSAGE_SOURCE = "theline-inicis-billing";
  static PAY_MESSAGE_SOURCE = "theline-inicis-pay";
  static #scripts = new Map();

  get id() {
    return "inicis-billing";
  }

  get isReady() {
    return true;
  }

  /** 연락처를 받아야 하는지 — 월간 자동결제 승인에 필요(연간 1회 결제는 필요 없음). */
  needsPhone(plan) {
    return !plan?.isYearly;
  }

  /** 미리 준비해야 하는 요금제인지(연간 1회 결제). */
  needsPreparation(plan) {
    return Boolean(plan?.isYearly);
  }

  static isMobile() {
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  }

  static #loadScript(src) {
    if (!InicisBillingGateway.#scripts.has(src)) {
      InicisBillingGateway.#scripts.set(
        src,
        new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = src;
          script.onload = resolve;
          script.onerror = () => reject(new Error("load"));
          document.head.appendChild(script);
        })
      );
    }
    return InicisBillingGateway.#scripts.get(src);
  }

  /** 연간 — 주문과 결제창을 미리 준비. → { ok, prepared } | { ok: false, reason } */
  async prepareOneTime(plan) {
    const { BillingApi } = await import("@/lib/billing");
    const result = await BillingApi.checkout(plan.code, "", InicisBillingGateway.isMobile());
    if (!result.ok) return SupabaseRepository.fail(result.message);
    try {
      if (!window.jQuery) await InicisBillingGateway.#loadScript(result.jqueryUrl); // 결제창 스크립트가 $를 씀
      if (!window.INIPayPro) await InicisBillingGateway.#loadScript(result.sdkUrl);
    } catch {
      return SupabaseRepository.fail("결제창을 불러오지 못했습니다. 새로고침한 뒤 다시 시도하시기 바랍니다.");
    }
    return SupabaseRepository.ok({ prepared: { oid: result.oid, params: result.params } });
  }

  /** 연간 — 준비해 둔 값으로 결제창을 바로 열고(누르기 안에서 기다림 없이), 결과를 기다립니다. */
  payOneTime(prepared) {
    if (!window.INIPayPro?.requestPayment) return Promise.resolve(SupabaseRepository.fail("결제창이 아직 준비되지 않았습니다."));
    const waiting = new Promise((resolve) => {
      const onMessage = (event) => {
        if (event.origin !== window.location.origin || event.data?.source !== InicisBillingGateway.PAY_MESSAGE_SOURCE) return;
        window.removeEventListener("message", onMessage);
        resolve(
          event.data.ok
            ? SupabaseRepository.ok({ notice: "결제를 마쳤습니다. 잠시 후 이동합니다…", redirectTo: "/pricing/complete?result=ok" })
            : SupabaseRepository.fail(event.data.message || "결제를 마치지 못했습니다.")
        );
      };
      window.addEventListener("message", onMessage);
    });
    window.INIPayPro.requestPayment(prepared.params);
    return waiting;
  }

  static #submit(action, fields, target) {
    const form = document.createElement("form");
    form.method = "POST";
    form.action = action;
    form.acceptCharset = "UTF-8";
    if (target) form.target = target;
    form.style.display = "none";
    for (const [name, value] of Object.entries(fields)) {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = String(value);
      form.appendChild(input);
    }
    document.body.appendChild(form);
    form.submit();
    form.remove();
  }

  /** 팝업이 보낸 결과를 기다렸다가 가입 확정 → { ok, reason } */
  static #waitForCard(popup, oid) {
    return new Promise((resolve) => {
      const done = (value) => {
        window.removeEventListener("message", onMessage);
        clearInterval(timer);
        resolve(value);
      };
      const onMessage = async (event) => {
        if (event.origin !== window.location.origin || event.data?.source !== InicisBillingGateway.MESSAGE_SOURCE) return;
        if (!event.data.ok) return done(SupabaseRepository.fail(event.data.message || "카드 등록을 마치지 못했습니다."));
        const { BillingApi } = await import("@/lib/billing");
        const confirmed = await BillingApi.confirm(event.data.oid || oid);
        done(confirmed.ok ? SupabaseRepository.ok({ completed: true }) : SupabaseRepository.fail(confirmed.message));
      };
      // 결과 없이 팝업을 닫으면(취소) 멈춥니다.
      const timer = setInterval(() => {
        if (popup.closed) setTimeout(() => done(SupabaseRepository.fail("카드 등록 창을 닫았습니다. 결제된 금액은 없습니다.")), 800);
      }, 600);
      window.addEventListener("message", onMessage);
    });
  }

  async startCheckout({ plan, buyerTel }) {
    const popup = window.open("", InicisBillingGateway.POPUP, "width=480,height=720,menubar=no,toolbar=no,location=no");
    const { BillingApi } = await import("@/lib/billing");
    const result = await BillingApi.checkout(plan.code, buyerTel);
    if (!result.ok) {
      popup?.close();
      return SupabaseRepository.fail(result.message);
    }
    if (!popup || popup.closed) {
      // 팝업이 막힌 경우 — 같은 창으로 카드 등록 창에 갑니다(돌아오면 /pricing/complete가 가입 확정).
      InicisBillingGateway.#submit(result.action, result.fields, "");
      return SupabaseRepository.ok({ notice: "카드 등록 화면으로 이동하고 있습니다…" });
    }
    InicisBillingGateway.#submit(result.action, result.fields, InicisBillingGateway.POPUP);
    const outcome = await InicisBillingGateway.#waitForCard(popup, result.oid);
    // 성공하면 화면이 결과 페이지로 넘어갑니다(redirectTo — PricingView가 이동).
    return outcome.ok ? SupabaseRepository.ok({ notice: "가입을 마쳤습니다. 잠시 후 이동합니다…", redirectTo: "/pricing/complete?result=ok" }) : outcome;
  }
}

/** 결제 문구 — 이용약관 제5조(lib/legalDocuments.js)와 가입 화면(SubscriptionTerms)이 똑같이 씁니다. */
export class PaymentRules {
  static PRICE = "멤버십 요금은 월간 5,000원, 연간 50,000원(부가세 포함)이며, 결제 화면에 표시된 금액이 적용됩니다.";
  static RECURRING =
    "정기결제를 신청하면 이용 기간이 끝날 때마다 등록한 결제수단으로 같은 금액이 자동 결제됩니다. 후원금이 바뀌는 경우 미리 알리고 다시 동의를 받습니다.";
  static AGENCY = "결제는 결제대행사(KG이니시스)를 통해 이루어지며, 회사는 카드번호 등 결제 정보를 직접 보관하지 않습니다.";
}

/** 환불 규정 문구 — 이용약관·환불정책(lib/legalDocuments.js)과 가입 화면(SubscriptionTerms)이 똑같이 씁니다. */
export class RefundRules {
  static FULL = `환불은 결제 후 7일 이내, 멤버십 혜택(${MembershipOffer.BENEFIT})을 이용하지 않았다면 전액 가능합니다.`;
  static YEARLY = "연간 멤버십은 중도 탈퇴 시 환불을 요청하면 이용한 개월 수만큼 월간 요금(5,000원)으로 계산한 금액을 뺀 나머지를 환불합니다.";
}

/** 결제 전에 보여줘야 하는 안내(전자상거래법상 청약철회·자동갱신 고지). 실제 문구는
 *  약관·환불정책 확정 후 법률 검토를 거쳐 바꿔야 합니다. */
export class SubscriptionTerms {
  /** recurring: 정기결제(자동 갱신)인지 — 결제 링크 같은 1회 결제면 false. */
  static lines(plan, { recurring = true } = {}) {
    // 연간은 언제나 1회 결제(자동갱신 없음) — 월간만 정기결제.
    const isRecurring = recurring && !plan.isYearly;
    return [
      isRecurring
        ? `월간 결제는 ${plan.intervalLabel}마다 ${plan.priceLabel}이 등록한 카드로 자동 결제되는 정기결제입니다. ${MembershipOffer.MANAGE_GUIDE} 언제든 해지할 수 있고, 해지하면 다음 결제일부터 결제되지 않습니다.`
        : `${plan.isYearly ? "연간" : "월간"} 결제는 ${plan.intervalLabel} 후원금 ${plan.priceLabel}을 한 번 결제하는 것입니다. 자동으로 다시 결제되지 않고, ${plan.intervalLabel}이 지나면 이용이 끝납니다.${plan.isYearly ? ` ${YearlyRenewal.GUIDE}` : ""}`,
      PaymentRules.PRICE,
      ...(isRecurring ? [PaymentRules.RECURRING] : []),
      PaymentRules.AGENCY,
      RefundRules.FULL,
      plan.isYearly
        ? `${RefundRules.YEARLY} ${YearlyRenewal.REFUND}`
        : "월간 멤버십은 이미 시작된 달의 요금은 환불되지 않습니다(결제 후 7일 이내 미이용 제외).",
    ];
  }
}
