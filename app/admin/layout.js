import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import AdminNav from "@/components/admin/AdminNav";
import { AdminGuard } from "@/lib/memberAdminServer";
import { PageGuard } from "@/lib/pageGuard";

export const metadata = { title: "관리자" };

// 관리자 페이지 — 운영사(플랫폼) 채널 소유자만(AdminGuard). 지금은 회원 관리가 중심이고,
// 이후 메뉴(결제·채널 등)는 components/admin/AdminNav.js에 더합니다. 표가 넓어서 플랫폼 화면보다 넓게 씁니다.
export default async function AdminLayout({ children }) {
  await PageGuard.requireSignIn("/admin");
  const guard = await AdminGuard.check();

  return (
    <div className="min-h-dvh bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <Link href="/admin" className="flex items-center gap-1.5 text-sm font-semibold text-stone-900">
            <ShieldCheck size={17} className="text-night-700" /> THE LINE 관리자
          </Link>
          <AdminNav />
          <Link href="/" className="ml-auto text-xs text-stone-500 hover:text-stone-800">
            사이트로 →
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        {guard.allowed ? (
          children
        ) : (
          <p className="rounded-2xl border border-stone-200 bg-white px-4 py-12 text-center text-sm text-stone-500">
            {guard.reason === "not-configured"
              ? "서버 키(SUPABASE_SERVICE_ROLE_KEY)가 설정되지 않아 관리자 페이지를 열 수 없습니다."
              : "관리자만 볼 수 있는 페이지입니다."}
          </p>
        )}
      </main>
    </div>
  );
}
