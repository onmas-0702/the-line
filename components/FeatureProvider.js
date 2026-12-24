"use client";

// 기능 설정(FeatureSettings)을 하위 컴포넌트에 나눠줍니다. 서버(app/layout.js → ServerFeatures)가 읽어
// 평범한 객체로 넘겨주고, 여기서 FeatureSettings로 되살립니다.

import { createContext, useContext, useMemo } from "react";
import { FeatureSettings } from "@/lib/features";

const FeatureContext = createContext(new FeatureSettings());

export default function FeatureProvider({ features, children }) {
  const settings = useMemo(() => new FeatureSettings(features), [features]);
  return <FeatureContext.Provider value={settings}>{children}</FeatureContext.Provider>;
}

export function useFeatures() {
  return useContext(FeatureContext);
}
