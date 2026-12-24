"use client";

// 관리자 페이지 > 기능 관리 — 스위치를 누르면 바로 저장되고, 화면 전체(메뉴 포함)가 새 설정으로 다시 그려집니다.
// 스위치 목록·설명은 lib/features.js(FeatureCatalog), 저장은 서버(/api/admin/features).

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useFeatures } from "@/components/FeatureProvider";
import { FeatureAdminApi, FeatureCatalog, FeatureSwitch } from "@/lib/features";

const { Kind } = FeatureSwitch;

/** isReady: DB에 기능 관리 표가 있는지. blockedReasons: 아직 켤 수 없는 스위치와 이유. */
export default function FeatureAdminView({ isReady, blockedReasons }) {
  const router = useRouter();
  const features = useFeatures();
  const [savingKey, setSavingKey] = useState(null);
  const [isRefreshing, startRefresh] = useTransition();
  const [error, setError] = useState("");
  const busy = savingKey !== null || isRefreshing;

  async function change(item, isOn) {
    if (isOn && item.confirmOn && !window.confirm(item.confirmOn)) return;
    setSavingKey(item.key);
    setError("");
    const result = await FeatureAdminApi.set(item.key, isOn);
    setSavingKey(null);
    if (result.ok) startRefresh(() => router.refresh());
    else setError(result.message);
  }

  const group = (kind) =>
    FeatureCatalog.ofKind(kind).map((item) => (
      <SwitchRow
        key={item.key}
        item={item}
        isOn={features.isOn(item.key)}
        blockedReason={blockedReasons[item.key]}
        disabled={!isReady || busy}
        onChange={(isOn) => change(item, isOn)}
      />
    ));

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-stone-900">기능 관리</h1>
        <p className="mt-0.5 break-keep text-xs text-stone-500">누르면 바로 저장됩니다. 끄거나 숨겨도 저장된 내용은 지워지지 않습니다.</p>
      </div>

      {!isReady && (
        <p className="break-keep rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          아직 저장할 곳이 없어 바꿀 수 없습니다. Supabase에서 0030_platform_features.sql을 한 번 실행해 주시기 바랍니다.
        </p>
      )}
      {error && (
        <p role="alert" className="break-keep rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      <SwitchGroup title="기능 켜기·끄기">{group(Kind.FEATURE)}</SwitchGroup>
      <SwitchGroup title="메뉴 보이기·숨기기">{group(Kind.MENU)}</SwitchGroup>
    </div>
  );
}

function SwitchGroup({ title, children }) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-stone-800">{title}</h2>
      <ul className="divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-white">{children}</ul>
    </section>
  );
}

function SwitchRow({ item, isOn, blockedReason, disabled, onChange }) {
  const isBlocked = Boolean(blockedReason) && !isOn; // 이미 켜진 것은 언제든 끌 수 있게
  const note = isBlocked ? blockedReason : item.note;
  return (
    <li className="flex items-center justify-between gap-4 px-4 py-3.5">
      <div className="min-w-0 break-keep">
        <p className="text-sm font-medium text-stone-900">{item.label}</p>
        {item.description && <p className="mt-0.5 text-xs leading-relaxed text-stone-500">{item.description}</p>}
        {note && <p className="mt-1 text-xs leading-relaxed text-night-700">{note}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className={`text-xs ${isOn ? "font-medium text-night-700" : "text-stone-500"}`}>{item.stateLabel(isOn)}</span>
        <button
          type="button"
          role="switch"
          aria-checked={isOn}
          aria-label={item.label}
          disabled={disabled || isBlocked}
          onClick={() => onChange(!isOn)}
          className={`relative h-7 w-12 rounded-full transition disabled:opacity-40 ${isOn ? "bg-night-700" : "bg-stone-300"}`}
        >
          <span className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${isOn ? "translate-x-5" : ""}`} />
        </button>
      </div>
    </li>
  );
}
