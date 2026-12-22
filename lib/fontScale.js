// 휴대폰의 "글자 크기" 설정과 상관없이 화면 디자인을 그대로 유지합니다.
//   · 아이폰·대부분의 브라우저: app/globals.css의 text-size-adjust: 100% 로 충분합니다.
//   · 안드로이드 앱 안의 브라우저(카카오톡 등): 휴대폰 글자 크기만큼 글자를 강제로 키우므로, 얼마나 커졌는지 재서
//     기준 글자 크기(html)를 그만큼 줄입니다. 글자·여백이 모두 rem이라 화면 전체가 원래 비율로 돌아옵니다.
//     → 글자 크기는 px가 아니라 rem(text-sm, text-[0.6875rem] …)으로 써야 이 보정을 받습니다.
// 두 손가락으로 화면을 확대하는 기능은 막지 않습니다.

export class FontScaleGuard {
  static BASE_PX = 16;

  /** 16px로 정했는데 실제로 measured px로 나왔을 때 넣을 기준 글자 크기. 보정이 필요 없으면 null. */
  static compensate(measured, base) {
    const ratio = measured / base;
    if (!(ratio > 0.5 && ratio < 3) || Math.abs(ratio - 1) < 0.01) return null;
    return `${(base / ratio).toFixed(3)}px`;
  }

  /** <head>에 넣는 스크립트 — 화면이 그려지기 전에 한 번 재고 맞춥니다(깜빡임 없음). */
  static script() {
    return `(function(){try{var c=function ${FontScaleGuard.compensate.toString()},r=document.documentElement,b=${FontScaleGuard.BASE_PX};r.style.fontSize=b+"px";var s=c(parseFloat(getComputedStyle(r).fontSize),b);r.style.fontSize=s||"";}catch(e){}})()`;
  }
}
