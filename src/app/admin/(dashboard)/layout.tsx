import Link from "next/link";
import type { ReactNode } from "react";
import { logout } from "../actions";

const tabs = [
  { href: "/admin", label: "ホーム" },
  { href: "/admin/faq", label: "よくある質問" },
  { href: "/admin/menu", label: "メニュー・料金" },
  { href: "/admin/logs", label: "やり取り" },
];

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background pb-20">
      <header className="flex min-h-11 items-center justify-between border-b border-border px-4 py-2">
        <h1 className="text-base font-bold text-foreground">店舗管理</h1>
        <form action={logout}>
          <button
            type="submit"
            className="min-h-11 rounded-lg border border-border px-3 text-sm text-secondary-foreground"
          >
            ログアウト
          </button>
        </form>
      </header>

      <main className="flex-1 px-4 py-4">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 flex border-t border-border bg-background">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className="flex min-h-11 flex-1 items-center justify-center px-1 py-2 text-center text-xs text-foreground"
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
