"use client";

// 청취 통계 막대그래프 — 막대 하나가 하루(주·달)입니다. 누르면 그 칸을 고르고, 올려 두면 숫자가 보입니다.

export default function ListeningChart({ stats, metric, selected, onSelect }) {
  const { period, buckets } = stats;
  const max = Math.max(...buckets.map((b) => metric.value(b.totals)));
  const last = buckets.length - 1;
  const selectedIndex = buckets.findIndex((b) => b.start === selected);

  return (
    <div role="group" aria-label={`${period.label}별 ${metric.label}`} className="flex gap-0.5">
      {buckets.map(({ start, totals }, i) => {
        const value = metric.value(totals);
        const isSelected = start === selected;
        // 이름이 서로 붙지 않게 하나 걸러 하나씩, 고른 칸 바로 옆은 비웁니다. 달은 짧아서 모두.
        const hasLabel = period.key === "month" || ((last - i) % 2 === 0 && Math.abs(i - selectedIndex) !== 1);
        // 끝 칸의 숫자가 그래프 밖으로 나가지 않게 안쪽으로 붙입니다.
        const align = i < 3 ? "left-0" : i > last - 3 ? "right-0" : "left-1/2 -translate-x-1/2";
        return (
          <button
            key={start}
            type="button"
            aria-pressed={isSelected}
            aria-label={`${period.longLabel(start)} ${metric.label} ${metric.text(totals)}`}
            onClick={() => onSelect(start)}
            className="group min-w-0 flex-1"
          >
            <span className="relative mt-6 flex h-36 items-end justify-center border-b border-stone-200">
              <span
                className={`relative w-full max-w-6 rounded-t ${isSelected ? "bg-night-700" : "bg-night-400 group-hover:bg-night-500"}`}
                style={{ height: value ? `max(3px, ${(value / max) * 100}%)` : 0 }}
              >
                <span
                  className={`pointer-events-none absolute bottom-full z-10 mb-1 whitespace-nowrap rounded bg-white px-1 text-xs font-semibold text-stone-900 ${align} ${
                    isSelected ? "group-hover:z-20" : "hidden group-hover:z-20 group-hover:block"
                  }`}
                >
                  {metric.text(totals)}
                </span>
              </span>
            </span>
            <span className={`mt-1.5 block h-4 whitespace-nowrap text-center text-[0.6875rem] ${isSelected ? "font-semibold text-stone-900" : "text-stone-500"}`}>
              {(hasLabel || isSelected) && <span className="-mx-2">{period.shortLabel(start)}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
