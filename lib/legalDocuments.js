// 이용약관 · 환불정책 · 개인정보처리방침 — 문서 내용을 한곳에 두고, 화면(components/legal/LegalArticle)이 그립니다.
// ⚠️ 초안입니다(2026-11 작성). 게시 전에 사업자 정보·운영 방식에 맞는지 검토하고, 가능하면 법률 검토를 받으세요.
// 결제 화면의 안내(lib/subscription.js의 SubscriptionTerms)와 환불 규정이 서로 같아야 합니다.

import { YearlyRenewal } from "@/lib/yearlyRenewal";
import { PLATFORM_INFO, PLATFORM_TITLE } from "@/lib/mockData";
import { MembershipOffer, PaymentRules, RefundRules } from "@/lib/subscription";

/** 문서 한 편 — sections: [{ id?, heading, paragraphs?: string[], items?: string[] }] */
export class LegalDocument {
  constructor({ title, effectiveDate, intro = "", sections }) {
    this.title = title;
    this.effectiveDate = effectiveDate;
    this.intro = intro;
    this.sections = sections;
    Object.freeze(this);
  }
}

const INFO = PLATFORM_INFO;
/** 문의 창구 — 전화가 없으면 이메일만. */
const CONTACTS = [INFO.email, INFO.phone].filter(Boolean);
const SERVICE = `${PLATFORM_TITLE}(이하 "서비스")`;
const EFFECTIVE_DATE = "2026년 12월 25일";
const MEMBER_BENEFIT = MembershipOffer.BENEFIT;
/** 회원 탈퇴를 하는 계정 화면으로 가는 길(웹). */
const ACCOUNT_GUIDE = `로그인한 뒤 전체 메뉴(☰)의 '${MembershipOffer.MANAGE_LABEL}'를 누르고 '계정' 메뉴에서`;

/** 개인정보 보호책임자 — 대표자가 맡습니다. */
export const PRIVACY_OFFICER = Object.freeze({
  name: INFO.representative,
  position: "대표",
  email: INFO.email,
  phone: INFO.phone,
});

/** 환불정책 — 이용약관 안의 한 장(#refund)이면서, 하단 요약에도 씁니다. */
export const REFUND_POLICY = Object.freeze([
  "멤버십은 월간(5,000원, 매월 자동 결제되는 정기결제)과 연간(50,000원, 1년 후원금을 한 번 결제)이 있으며, 결제일로부터 멤버십 자격이 부여됩니다. 연간 멤버십은 자동으로 다시 결제되지 않습니다.",
  RefundRules.FULL,
  "월간 멤버십은 이미 시작된 달의 요금은 환불되지 않습니다(위 7일 이내 미이용 경우 제외).",
  RefundRules.YEARLY,
  `${YearlyRenewal.GUIDE} ${YearlyRenewal.REFUND}`,
  `월간 멤버십은 ${MembershipOffer.MANAGE_GUIDE} 언제든 해지할 수 있으며, 해지하면 다음 결제일부터 결제되지 않고 남은 기간까지는 이용할 수 있습니다.`,
  "환불은 결제한 수단(카드 취소)으로 진행되며, 카드사 사정에 따라 영업일 기준 3~7일이 걸릴 수 있습니다.",
  `환불 문의: ${CONTACTS.join(" · ")}`,
]);

export const TERMS = new LegalDocument({
  title: "이용약관",
  effectiveDate: EFFECTIVE_DATE,
  intro: `이 약관은 ${INFO.companyName}(이하 "회사")가 운영하는 ${SERVICE}의 이용 조건과 절차, 회사와 회원의 권리·의무를 정합니다.`,
  sections: [
    {
      heading: "제1조 (용어)",
      items: [
        "방문자: 로그인하지 않고 서비스를 이용하는 사람",
        "일반회원: 이메일 또는 소셜 계정(카카오·구글)으로 가입한 사람",
        "멤버십 회원: 일반회원 중 월간 또는 연간 후원금을 결제한 사람",
        "후원회원: 선교·구제를 목적으로 정기결제 이외의 특별 금액으로 후원한 사람",
        "콘텐츠: 서비스에 게시된 오디오, 이미지, 글 등",
      ],
    },
    {
      heading: "제2조 (약관의 게시와 변경)",
      paragraphs: [
        "회사는 이 약관을 서비스 화면 하단에 게시합니다.",
        "약관을 바꿀 때는 시행일 7일 전(회원에게 불리한 변경은 30일 전)부터 바뀌는 내용과 시행일을 알립니다. 회원이 시행일까지 거부 의사를 밝히지 않으면 동의한 것으로 봅니다.",
      ],
    },
    {
      heading: "제3조 (회원가입과 탈퇴)",
      paragraphs: [
        "회원가입은 이 약관과 개인정보처리방침에 동의하고 가입 절차를 마치면 이루어집니다.",
        "회원은 언제든 탈퇴를 요청할 수 있으며, 회사는 관련 법령에 따라 보관해야 하는 정보를 제외하고 지체 없이 회원 정보를 삭제합니다.",
      ],
    },
    {
      heading: "제4조 (서비스 내용)",
      items: [
        "모든 콘텐츠 듣기와 댓글·좋아요는 무료입니다(댓글·좋아요는 회원).",
        `멤버십 회원은 회사가 제공하는 ${MEMBER_BENEFIT}를 받습니다.`,
        "회사는 서비스 개선을 위해 기능을 추가·변경할 수 있으며, 유료 기능이 줄어드는 변경은 미리 알립니다.",
      ],
    },
    {
      heading: "제5조 (멤버십 결제와 자동갱신)",
      paragraphs: [
        PaymentRules.PRICE,
        PaymentRules.RECURRING,
        PaymentRules.AGENCY,
      ],
    },
    {
      id: "refund",
      heading: "제6조 (청약철회와 환불)",
      items: REFUND_POLICY,
    },
    {
      heading: "제7조 (회원의 의무와 게시물)",
      items: [
        "회원은 다른 사람의 정보를 도용하거나, 서비스 운영을 방해하거나, 법령·공서양속에 어긋나는 게시물을 올려서는 안 됩니다.",
        "회사는 위와 같은 게시물(욕설, 비방, 광고, 음란물, 저작권 침해 등)을 알림 없이 숨기거나 삭제할 수 있고, 반복되면 이용을 제한할 수 있습니다.",
        "회원이 쓴 댓글 등의 저작권은 회원에게 있으며, 회사는 서비스 안에서 보여 주는 범위에서만 이용합니다.",
      ],
    },
    {
      heading: "제8조 (콘텐츠의 저작권)",
      paragraphs: [
        "서비스의 콘텐츠에 대한 권리는 회사 또는 각 콘텐츠의 제작자에게 있습니다. 회원은 개인적인 감상 목적 외에 복제·배포·판매할 수 없습니다.",
      ],
    },
    {
      heading: "제9조 (서비스 중단과 책임의 한계)",
      paragraphs: [
        "회사는 설비 점검, 장애, 천재지변 등 부득이한 사유로 서비스를 일시 중단할 수 있으며, 미리 알릴 수 없는 경우에는 사후에 알립니다.",
        "회사는 회원의 귀책 사유로 생긴 손해나, 회원끼리 또는 회원과 제3자 사이의 분쟁에 대해서는 책임을 지지 않습니다. 다만 회사의 고의 또는 중대한 과실이 있는 경우는 예외입니다.",
      ],
    },
    {
      heading: "제10조 (분쟁 해결)",
      paragraphs: [
        `서비스 이용 중 불편이나 분쟁이 있으면 ${CONTACTS.join(" 또는 ")}로 연락할 수 있으며, 회사는 이를 성실히 처리합니다.`,
        "이 약관은 대한민국 법률을 따르며, 분쟁에 관한 소송은 민사소송법에 따른 관할 법원에 제기합니다.",
      ],
    },
  ],
});

export const PRIVACY = new LegalDocument({
  title: "개인정보처리방침",
  effectiveDate: EFFECTIVE_DATE,
  intro: `${INFO.companyName}(이하 "회사")는 ${SERVICE}를 운영하며, 개인정보 보호법에 따라 이용자의 개인정보를 다음과 같이 처리합니다.`,
  sections: [
    {
      heading: "1. 수집하는 개인정보",
      items: [
        "회원가입·로그인: 이메일, 이름(닉네임), 소셜 로그인 식별값(카카오·구글로 가입한 경우 해당 서비스가 제공하는 이메일·이름·프로필 사진)",
        "멤버십 결제: 연락처(자동 결제 승인용), 결제 일시, 금액, 결제 상태, 결제대행사가 발급한 거래 번호·자동결제 키, 카드사와 카드번호 끝 4자리(전체 카드번호는 회사가 받지 않습니다)",
        "서비스 이용: 좋아요·담아두기·감상일기·댓글 기록, 댓글 신고·차단 기록, 재생 기록, 접속 일시, 기기·브라우저 정보",
        "알림을 켠 경우: 휴대폰·브라우저 알림 수신을 위한 기기 등록 정보",
      ],
    },
    {
      heading: "2. 이용 목적",
      items: [
        "회원 식별과 로그인, 부정 이용 방지",
        "멤버십 결제·환불 처리와 이용 기간 관리",
        "콘텐츠와 회원 기능 제공",
        "새 콘텐츠·공지 알림 발송(알림을 켠 경우)",
        "문의 응대와 서비스 개선을 위한 통계(개인을 알아볼 수 없는 형태)",
      ],
    },
    {
      heading: "3. 보유 기간",
      paragraphs: ["회원 탈퇴 시 지체 없이 파기합니다. 다만 법령에 따라 아래 정보는 정해진 기간 동안 보관합니다."],
      items: [
        "계약 또는 청약철회, 대금 결제 및 재화 공급에 관한 기록: 5년(전자상거래법)",
        "소비자 불만 또는 분쟁 처리에 관한 기록: 3년(전자상거래법)",
        "표시·광고에 관한 기록: 6개월(전자상거래법)",
        "접속 기록: 3개월(통신비밀보호법)",
      ],
    },
    {
      heading: "4. 제3자 제공",
      paragraphs: ["회사는 이용자의 개인정보를 제3자에게 제공하지 않습니다. 다만 법령에 따라 수사기관 등이 요청하는 경우는 예외입니다."],
    },
    {
      heading: "5. 처리 위탁과 국외 이전",
      paragraphs: ["서비스 운영을 위해 아래 업체에 개인정보 처리를 맡기고 있습니다. 일부 업체는 해외 클라우드에서 정보를 처리합니다."],
      items: [
        "KG이니시스(대한민국): 멤버십 결제 처리",
        "Supabase Inc.(미국): 회원 정보·이용 기록·콘텐츠 저장, 로그인 처리 — 회원 탈퇴 또는 위탁 계약 종료 시까지",
        "Vercel Inc.(미국): 웹사이트 호스팅과 접속 처리 — 위탁 계약 종료 시까지",
        "카카오·구글: 소셜 로그인(이용자가 해당 로그인을 고른 경우)",
      ],
    },
    {
      heading: "6. 파기 절차와 방법",
      paragraphs: ["보유 기간이 끝나거나 목적을 이룬 정보는 지체 없이 파기합니다. 전자 파일은 복구할 수 없는 방법으로 삭제합니다."],
    },
    {
      id: "account-deletion",
      heading: "7. 이용자의 권리와 회원 탈퇴",
      paragraphs: [
        "이용자는 언제든 자신의 개인정보를 열람·정정·삭제하거나 처리 정지를 요구할 수 있고, 회원 탈퇴로 동의를 철회할 수 있습니다. 아래 개인정보 보호책임자에게 연락하면 지체 없이 처리합니다.",
        `회원 탈퇴 방법: 웹사이트에서는 ${ACCOUNT_GUIDE} '탈퇴하기'를 누르면 바로 탈퇴할 수 있습니다. 앱에서는 로그인한 뒤 '마이페이지' 화면의 '회원 탈퇴'를 누르면 됩니다.`,
        "탈퇴하면 로그인 계정, 프로필(이름·이메일), 댓글, 좋아요·담아두기, 감상일기, 알림 설정이 지체 없이 지워집니다. 위 3항의 법령상 보관 정보만 정해진 기간 동안 따로 보관한 뒤 파기합니다.",
        "로그인할 수 없어 직접 탈퇴하기 어려우면 아래 개인정보 보호책임자 이메일로 탈퇴를 요청할 수 있습니다.",
      ],
    },
    {
      heading: "8. 안전성 확보 조치",
      items: [
        "접속 암호화(HTTPS)와 데이터베이스 접근 권한 제한(본인 정보만 볼 수 있는 규칙)",
        "운영자 계정 최소화와 접근 기록 관리",
        "결제 정보는 결제대행사가 처리하고 회사는 보관하지 않습니다",
      ],
    },
    {
      heading: "9. 쿠키",
      paragraphs: [
        "로그인 상태 유지, 화면 설정(예: 목록 개수) 기억, 청취 횟수의 중복 확인과 청취 통계를 위해 쿠키와 브라우저 저장소를 씁니다. 브라우저 설정에서 쿠키를 거부할 수 있지만, 그 경우 로그인이 필요한 기능을 쓸 수 없습니다.",
      ],
    },
    {
      id: "officer",
      heading: "10. 개인정보 보호책임자",
      items: [
        `성명: ${PRIVACY_OFFICER.name} (${PRIVACY_OFFICER.position})`,
        `이메일: ${PRIVACY_OFFICER.email}`,
        ...(PRIVACY_OFFICER.phone ? [`전화: ${PRIVACY_OFFICER.phone}`] : []),
      ],
      paragraphs: [
        "개인정보 침해에 대한 신고나 상담이 필요하면 개인정보침해신고센터(privacy.kisa.or.kr, 국번 없이 118), 개인정보분쟁조정위원회(kopico.go.kr, 1833-6972)에 문의할 수 있습니다.",
      ],
    },
    {
      heading: "11. 방침의 변경",
      paragraphs: ["이 방침이 바뀌면 시행 7일 전부터 서비스 화면에 알립니다."],
    },
  ],
});
