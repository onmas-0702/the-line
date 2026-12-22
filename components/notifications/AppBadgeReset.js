"use client";

// 더 라인을 열어 보면 홈 화면 아이콘의 새 글 숫자를 지웁니다. 화면에는 아무것도 그리지 않습니다.

import { useEffect } from "react";
import { AppBadge } from "@/lib/appBadge";

export default function AppBadgeReset() {
  useEffect(() => AppBadge.watch(), []);
  return null;
}
