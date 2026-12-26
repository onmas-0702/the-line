"use client";

// 관리자 모드 > 통계 — 일·주·월로 청취수와 청취 시간을 봅니다. 막대를 누르면 그날(주·달)의 숫자와 콘텐츠 순위가 나옵니다.
// 계산은 lib/listeningStats.js, 기록은 lib/listeningMeter.js.

import { useEffect, useState } from "react";
import { useChannel } from "@/components/ChannelProvider";
import ListeningChart from "@/components/studio/ListeningChart";
import { ListeningPeriod } from "@/lib/listeningStats";

const METRICS = Object.freeze([
  { key: "listens", label: "청취수", value: (t) => t.listens, text: (t) => t.listensLabel },
  { key: "seconds", label: "청취 시간", value: (t) => t.seconds, text: (t) => t.timeLabel },
]);

export default function StatsPanel() {
  const { repos } = useChannel();
  const [period, setPeriod] = useState(ListeningPeriod.DAY);
  const [metric, setMetric] = useState(METRICS[0]);
  const [loaded, setLoaded] = useState({ stats: null, failedKey: null });
  const [selected, setSelected] = useState(null); // 누른 막대 — 없으면 지금(오늘·이번 주·이번 달)

  useEffect(() => {
    let cancelled = false;
    repos.stats.load(period).then((result) => {
      if (!cancelled) setLoaded(result.ok ? { stats: result.stats, failedKey: null } : { stats: null, failedKey: period.key });
    });
    return () => {
      cancelled = true;
    };
  }, [repos, period]);

  function changePeriod(next) {
    setPeriod(next);
    setSelected(null);
  }

  const stats = loaded.stats?.period === period ? loaded.stats : null;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-stone-900">청취 통계</h2>
        <p className="mt-1 break-keep text-xs leading-relaxed text-stone-500">
          같은 기기는 콘텐츠마다 하루 1회로 세고, 3초 넘게 들은 것만 셉니다. 기록은 통계를 시작한 날부터 쌓입니다.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segments label="기간 단위" items={ListeningPeriod.ALL} active={period} onSelect={changePeriod} />
        <Segments label="볼 숫자" items={METRICS} active={metric} onSelect={setMetric} />
      </div>

      {stats ? (
        <StatsBody stats={stats} metric={metric} selected={selected ?? stats.buckets.at(-1).start} onSelect={setSelected} />
      ) : (
        <p className="break-keep rounded-2xl border border-stone-200 bg-white px-4 py-12 text-center text-sm text-stone-500">
          {loaded.failedKey === period.key ? "통계를 불러오지 못했습니다. 잠시 뒤 다시 시도해 주시기 바랍니다." : "불러오는 중…"}
        </p>
      )}
    </div>
  );
}

function Segments({ label, items, active, onSelect }) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 rounded-full bg-stone-100 p-1 text-sm">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          aria-pressed={active === item}
          onClick={() => onSelect(item)}
          className={`whitespace-nowrap rounded-full px-3.5 py-1 transition ${active === item ? "bg-white font-medium text-stone-900 shadow-sm" : "text-stone-500"}`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

function StatsBody({ stats, metric, selected, onSelect }) {
  const { period } = stats;
  const totals = stats.totalsOf(selected);
  const contents = stats.contentsOf(selected);
  const isCurrent = selected === stats.buckets.at(-1).start;

  return (
    <>
      <section className="rounded-2xl border border-stone-200 bg-white p-4">
        <ListeningChart stats={stats} metric={metric} selected={selected} onSelect={onSelect} />
        {stats.isEmpty && <p className="mt-3 text-center text-xs text-stone-500">아직 쌓인 기록이 없습니다.</p>}
      </section>

      <section>
        <h3 className="text-sm font-semibold text-stone-900">
          {period.longLabel(selected)}
          {isCurrent && <span className="ml-1.5 font-normal text-stone-500">{period.currentLabel}</span>}
        </h3>
        <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Tile label="청취수" value={totals.listensLabel} />
          <Tile label="청취 시간" value={totals.timeLabel} />
          <Tile label="1회 평균" value={totals.averageLabel} />
          <Tile label="끝까지 들은 비율" value={totals.finishedLabel} />
        </dl>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-stone-900">콘텐츠별 순위</h3>
        {contents.length === 0 ? (
          <p className="mt-2 rounded-2xl border border-stone-200 bg-white px-4 py-8 text-center text-sm text-stone-500">들은 기록이 없습니다.</p>
        ) : (
          <ol className="mt-2 divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-white">
            {contents.map((content, i) => (
              <li key={content.audioId} className="flex items-start gap-3 px-4 py-3">
                <span className="w-5 shrink-0 text-sm font-semibold tabular-nums text-night-700">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="break-keep text-sm font-medium text-stone-900">{content.title}</p>
                  <p className="mt-0.5 break-keep text-xs text-stone-500">
                    {content.totals.timeLabel} · 평균 {content.totals.averageLabel} · 끝까지 {content.totals.finishedLabel}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-stone-900">{content.totals.listensLabel}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}

function Tile({ label, value }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white px-3.5 py-3">
      <dt className="text-xs text-stone-500">{label}</dt>
      <dd className="mt-1 break-keep text-base font-semibold text-stone-900">{value}</dd>
    </div>
  );
}
