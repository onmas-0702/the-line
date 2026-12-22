"""인증 메일 템플릿 3종을 한 틀에서 만듭니다.

    python3 supabase/email-templates/build.py

만들어진 .html 파일을 Supabase → Authentication → Email Templates에 붙여 넣습니다(README.md 참고).
문구나 사업자 정보를 바꿀 때는 이 파일을 고친 뒤 다시 실행하세요.
"""

from dataclasses import dataclass
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent

BRAND = "은혜의 밤 The line"
# 메인 화면 상단(밤하늘 그림 + "은혜의 밤, The line" 제목 글꼴)을 그대로 찍은 이미지.
# 메일 프로그램은 웹 글꼴을 못 쓰는 곳이 많아 제목까지 그림에 넣었습니다.
HEADER_URL = "https://theline.it.kr/brand/email-header.jpg"
HEADER_ALT = "은혜의 밤, The line"
DOMAIN = "theline.it.kr"

# lib/mockData.js 의 사업자 정보와 같게 유지합니다.
BUSINESS = {
    "상호": "THE LINE(은혜의 밤, The line)",
    "대표": "김오룡",
    "고유번호": "609-82-90362",
    "통신판매업 신고": "준비 중",
    "주소": "경남 양산시 하북면 신평5길 6",
    "고객문의": "support@theline.it.kr",
}

NAVY = "#1f2d5c"
NAVY_DEEP = "#172247"
GOLD = "#f6d27a"
CREAM = "#fffdf8"
PAGE = "#f3f1ec"
INK = "#1c1917"
TEXT = "#44403c"
MUTED = "#78716c"
FAINT = "#a8a29e"
LINE = "#e7e2d8"

SANS = "Apple SD Gothic Neo,'Malgun Gothic','맑은 고딕',sans-serif"
SERIF = "'Noto Serif KR','Nanum Myeongjo',Georgia,serif"


@dataclass(frozen=True)
class AuthEmail:
    file: str
    supabase_name: str
    subject: str
    link_type: str
    preheader: str
    heading: str
    body_html: str
    button: str
    expiry: str
    not_you: str

    @property
    def link(self) -> str:
        # 링크가 supabase.co 가 아니라 우리 도메인으로 보이게 합니다. app/(platform)/auth/callback 이 처리.
        return (
            "{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}"
            f"&type={self.link_type}&redirect_to={{{{ .RedirectTo }}}}"
        )

    def render(self) -> str:
        return TEMPLATE.format(
            supabase_name=self.supabase_name,
            subject=self.subject,
            brand=BRAND,
            header=HEADER_URL,
            header_alt=HEADER_ALT,
            domain=DOMAIN,
            preheader=self.preheader,
            heading=self.heading,
            body=self.body_html,
            button=self.button,
            link=self.link,
            expiry=self.expiry,
            not_you=self.not_you,
            business=BusinessFooter.html(),
            NAVY=NAVY, NAVY_DEEP=NAVY_DEEP, GOLD=GOLD, CREAM=CREAM, PAGE=PAGE, INK=INK,
            TEXT=TEXT, MUTED=MUTED, FAINT=FAINT, LINE=LINE, SANS=SANS, SERIF=SERIF,
        )

    def write(self) -> Path:
        path = HERE / self.file
        path.write_text(self.render(), encoding="utf-8")
        return path


class BusinessFooter:
    @staticmethod
    def html() -> str:
        items = [f"{escape(k)} {escape(v)}" for k, v in BUSINESS.items()]
        lines = [" · ".join(items[:3]), " · ".join(items[3:5]), items[5]]
        return "<br>".join(lines)


TEMPLATE = """<!-- Supabase → Authentication → Email Templates → "{supabase_name}"
     제목(Subject): {subject}
     이 파일은 build.py 로 만듭니다. 직접 고치지 말고 build.py 를 고친 뒤 다시 실행하세요. -->
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light only">
  <title>{brand} — {heading}</title>
</head>
<body style="margin:0; padding:0; background-color:{PAGE};">
  <div style="display:none; max-height:0; overflow:hidden; color:{PAGE};">{preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:{PAGE};">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px; background-color:{CREAM}; border:1px solid {LINE}; border-radius:16px; overflow:hidden;">
          <!-- 머리: 메인 화면 상단 그림과 제목 -->
          <tr>
            <td align="center" style="background-color:#0b1530; padding:0; font-size:0; line-height:0;">
              <a href="https://{domain}" target="_blank" style="text-decoration:none;"><img src="{header}" width="520" alt="{header_alt}" style="display:block; width:100%; max-width:520px; height:auto; border:0; font-family:{SERIF}; font-size:22px; line-height:1.4; color:#ffffff;"></a>
            </td>
          </tr>
          <!-- 본문 -->
          <tr>
            <td style="padding:36px 36px 0 36px; font-family:{SANS}; color:{TEXT}; font-size:15px; line-height:1.8; word-break:keep-all;">
              <p style="margin:0 0 14px 0; font-family:{SERIF}; font-size:19px; font-weight:600; color:{INK};">{heading}</p>
              <p style="margin:0;">{body}</p>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:30px 36px 6px 36px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="border-radius:999px; background-color:{NAVY};">
                    <a href="{link}" target="_blank" style="display:inline-block; padding:15px 40px; font-family:{SANS}; font-size:15px; font-weight:700; color:#ffffff; text-decoration:none; border-radius:999px;">{button}</a>
                  </td>
                </tr>
              </table>
              <p style="margin:12px 0 0 0; font-family:{SANS}; font-size:12px; color:{MUTED};">{expiry}</p>
            </td>
          </tr>
          <!-- 안전 안내 -->
          <tr>
            <td style="padding:26px 36px 0 36px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f6f3ec; border:1px solid {LINE}; border-radius:12px;">
                <tr>
                  <td style="padding:16px 18px; font-family:{SANS}; font-size:13px; line-height:1.7; color:{TEXT}; word-break:keep-all;">
                    <strong style="color:{INK};">안전 안내</strong><br>
                    · 위 버튼은 <strong style="color:{INK};">{domain}</strong> 으로만 연결됩니다.<br>
                    · {brand}은 메일·문자·전화로 비밀번호나 카드 정보를 절대 묻지 않습니다.<br>
                    · {not_you}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- 버튼이 안 될 때 -->
          <tr>
            <td style="padding:24px 36px 34px 36px; font-family:{SANS}; color:{FAINT}; font-size:12px; line-height:1.7; word-break:keep-all;">
              버튼이 눌리지 않으면 아래 주소를 복사해 브라우저 주소창에 붙여 넣으시기 바랍니다.<br>
              <a href="{link}" style="color:{MUTED}; word-break:break-all;">{link}</a>
            </td>
          </tr>
        </table>
        <!-- 바닥: 사업자 정보 -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;">
          <tr>
            <td align="center" style="padding:22px 12px 0 12px; font-family:{SANS}; font-size:11px; color:{FAINT}; line-height:1.8; word-break:keep-all;">
              이 메일은 발신 전용입니다. 궁금한 점은 아래 고객문의 메일로 보내시기 바랍니다.<br><br>
              {business}<br><br>
              <a href="https://{domain}" style="color:{MUTED}; text-decoration:none;">{domain}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
"""

EMAILS = [
    AuthEmail(
        file="confirm-signup.html",
        supabase_name="Confirm signup",
        subject=f"[{BRAND}] 회원가입 이메일 인증",
        link_type="signup",
        preheader=f"{BRAND}에 오신 것을 환영합니다. 버튼 한 번으로 가입이 마무리됩니다.",
        heading="이메일 인증 안내",
        body_html=(
            f'<strong style="color:{INK};">{{{{ .Email }}}}</strong> 주소로 {BRAND} 회원가입을 신청하셨습니다.<br>'
            "아래 버튼을 누르면 이메일 인증이 끝나고, 바로 로그인된 상태로 이어집니다."
        ),
        button="이메일 인증하기",
        expiry="이 링크는 1시간 동안, 한 번만 사용할 수 있습니다.",
        not_you="직접 신청하지 않으셨다면 이 메일을 무시하시기 바랍니다. 가입은 진행되지 않습니다.",
    ),
    AuthEmail(
        file="reset-password.html",
        supabase_name="Reset Password",
        subject=f"[{BRAND}] 비밀번호 재설정 안내",
        link_type="recovery",
        preheader="비밀번호 재설정을 요청하셨습니다. 버튼을 누르면 새 비밀번호를 정할 수 있습니다.",
        heading="비밀번호 재설정 안내",
        body_html=(
            f'<strong style="color:{INK};">{{{{ .Email }}}}</strong> 계정의 비밀번호 재설정을 요청하셨습니다.<br>'
            "아래 버튼을 누르면 새 비밀번호를 정하는 화면으로 이동합니다."
        ),
        button="새 비밀번호 정하기",
        expiry="이 링크는 1시간 동안, 한 번만 사용할 수 있습니다.",
        not_you="직접 요청하지 않으셨다면 이 메일을 무시하시기 바랍니다. 지금 비밀번호는 그대로 유지됩니다.",
    ),
    AuthEmail(
        file="change-email.html",
        supabase_name="Change Email Address",
        subject=f"[{BRAND}] 이메일 주소 변경 확인",
        link_type="email_change",
        preheader="계정 이메일 주소 변경을 확인하는 메일입니다.",
        heading="이메일 주소 변경 확인",
        body_html=(
            f'계정 이메일을 <strong style="color:{INK};">{{{{ .Email }}}}</strong>에서 '
            f'<strong style="color:{INK};">{{{{ .NewEmail }}}}</strong>(으)로 바꾸도록 요청하셨습니다.<br>'
            "아래 버튼을 누르면 변경이 완료됩니다."
        ),
        button="변경 확인하기",
        expiry="이 링크는 1시간 동안, 한 번만 사용할 수 있습니다.",
        not_you="직접 요청하지 않으셨다면 이 메일을 무시하시고, 비밀번호를 바꾸시기 바랍니다.",
    ),
]


if __name__ == "__main__":
    for email in EMAILS:
        print("만듦:", email.write().relative_to(HERE.parent.parent))
