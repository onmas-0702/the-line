// THE LINE 운영 > 주요사업의 아이콘 — 남색으로 채운 원 안에 꽉 찬 흰색 그림(같은 크기·한 가지 색).
// name은 lib/aboutTheLine.js의 TheLineManagement.BUSINESSES의 key와 맞춥니다.
// 그림은 100×100 안에 그리고, 파낸 부분(CUT·CUT_LINE)은 원과 같은 남색으로 칠합니다.

const CUT = "fill-night-600";
const CUT_LINE = { className: "stroke-night-600", strokeWidth: 2.6, strokeLinecap: "round", fill: "none" };

const GLYPHS = {
  // 묵상 콘텐츠 제작 — 초승달과 펼친 성경
  meditation: (
    <>
      <path d="M48.4 79C41 73 31 71 19 72V47C31 46 41 48 48.4 54Z M51.6 79C59 73 69 71 81 72V47C69 46 59 48 51.6 54Z" />
      <path
        d="M26 54.5C32 54.5 37 56 41.5 58.5M26 62.5C32 62.5 37 64 41.5 66.5M74 54.5C68 54.5 63 56 58.5 58.5M74 62.5C68 62.5 63 64 58.5 66.5"
        {...CUT_LINE}
      />
      <path d="M51 16A13 13 0 1 0 62.5 34A11.5 11.5 0 0 1 51 16Z" />
    </>
  ),
  // 온라인 강의 — 재생 버튼이 있는 모니터
  lecture: (
    <>
      <rect x="19" y="25" width="62" height="42" rx="5" />
      <path d="M44 36.5Q44 34.5 46 35.6L61 44.6Q63 46 61 47.4L46 56.4Q44 57.5 44 55.5Z" className={CUT} />
      <path d="M45 67H55V74H64A2.5 2.5 0 0 1 64 79H36A2.5 2.5 0 0 1 36 74H45Z" />
    </>
  ),
  // 출판 — 책 한 권
  publishing: (
    <>
      <path d="M35 19H72A3 3 0 0 1 75 22V78A3 3 0 0 1 72 81H35A9 9 0 0 1 26 72V28A9 9 0 0 1 35 19Z" />
      <path d="M35 68H75V75H35A3.5 3.5 0 0 1 35 68Z" className={CUT} />
      <path d="M42 33H63M42 42H56" {...CUT_LINE} strokeWidth={3.4} />
    </>
  ),
  // 선교 및 구제사업 — 십자가를 품은 하트
  mission: (
    <>
      <path d="M50 81C32 68 19 57 19 42C19 31.5 27 24 36 24C42.5 24 47.5 27.3 50 32.5C52.5 27.3 57.5 24 64 24C73 24 81 31.5 81 42C81 57 68 68 50 81Z" />
      <path d="M47 36H53V43.5H60.5V49.5H53V66H47V49.5H39.5V43.5H47Z" className={CUT} />
    </>
  ),
};

export default function BusinessIcon({ name, className = "" }) {
  return (
    <svg viewBox="0 0 160 160" aria-hidden className={className}>
      <circle cx="80" cy="80" r="78.5" className="fill-night-600" />
      <g transform="translate(23 23) scale(1.14)" className="fill-white">
        {GLYPHS[name]}
      </g>
    </svg>
  );
}
