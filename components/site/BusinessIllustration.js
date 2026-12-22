// THE LINE 운영 > 주요사업의 선 그림. 모두 같은 크기(140×120)와 같은 굵기의 선으로 그리고,
// 그림 바닥(y=120)이 아래 가로선에 닿아 "한 줄 위에 서 있는" 모양이 됩니다.
// key는 lib/aboutTheLine.js의 TheLineManagement.BUSINESSES와 맞춥니다.

const DRAWINGS = {
  // 묵상 콘텐츠 — 밤하늘 초승달 아래 펼친 성경
  meditation: (
    <>
      <path d="M68 118C52 105 24 104 3 110V60C24 54 52 56 68 70C84 56 112 54 133 60V110C112 104 84 105 68 118Z" />
      <path d="M68 70V118" />
      <path d="M18 75C31 72 43 74 54 80M18 90C31 87 43 89 54 95M118 75C105 72 93 74 82 80M118 90C105 87 93 89 82 95" />
      <path d="M71 6A19 19 0 1 0 87 34A16 16 0 0 1 71 6Z" />
      <Dot x={104} y={14} />
      <Dot x={34} y={30} />
    </>
  ),
  // 온라인 강의 — 노트북 속 재생 버튼
  lecture: (
    <>
      <rect x="16" y="28" width="108" height="74" rx="7" />
      <path d="M16 102L3 118H137L124 102" />
      <path d="M60 46L84 60L60 74Z" />
      <path d="M32 88H108" />
      <Dot x={62} y={88} />
    </>
  ),
  // 출판 — 눕혀 쌓은 책과 세워 둔 책
  publishing: (
    <>
      <rect x="3" y="94" width="88" height="25" rx="4" />
      <rect x="11" y="69" width="76" height="25" rx="4" />
      <rect x="5" y="44" width="80" height="25" rx="4" />
      <path d="M19 94V119M27 69V94M21 44V69" />
      <path d="M62 94V108L67 103L72 108V94" />
      <rect x="99" y="26" width="30" height="93" rx="4" />
      <path d="M99 42H129M99 103H129M114 56V88" />
      <Dot x={45} y={30} />
    </>
  ),
  // 선교 및 구제사업 — 지구와 마음
  mission: (
    <>
      <circle cx="54" cy="68" r="51" />
      <ellipse cx="54" cy="68" rx="21" ry="51" />
      <path d="M3 68H105M11 42H97M11 94H97" />
      <path
        className="fill-white"
        d="M105 116C88 104 78 95 78 83C78 74 85 68 92 68C98 68 103 71 105 76C107 71 112 68 118 68C125 68 132 74 132 83C132 95 122 104 105 116Z"
      />
      <Dot x={118} y={34} />
    </>
  ),
};

/** 선 끝의 점 — THE LINE 소개의 "세 가지 선"과 같은 표시. */
function Dot({ x, y }) {
  return <circle cx={x} cy={y} r="3" className="fill-night-500" stroke="none" />;
}

export default function BusinessIllustration({ name, className = "" }) {
  return (
    <svg
      viewBox="0 0 140 120"
      preserveAspectRatio="xMinYMax meet"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`text-night-500 ${className}`}
    >
      {DRAWINGS[name]}
    </svg>
  );
}
