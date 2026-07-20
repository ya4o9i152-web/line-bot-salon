import Link from "next/link";
import { listMenuItems } from "@/lib/supabase";

// 認証済みオーナーが常に最新のメニューを見られるよう、ビルド時に静的化せず
// リクエストごとにSupabaseから取得する。
export const dynamic = "force-dynamic";

export default async function MenuListPage() {
  const menuItems = await listMenuItems();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-foreground">メニュー・料金</h2>
      </div>

      <Link
        href="/admin/menu/new"
        className="flex min-h-11 w-full items-center justify-center rounded-lg bg-primary px-4 text-base font-medium text-primary-foreground"
      >
        ＋ メニューを追加
      </Link>

      {menuItems.length === 0 ? (
        <p className="rounded-lg bg-muted px-4 py-4 text-sm text-muted-foreground">
          まだメニューが登録されていません。上のボタンから追加してください。
        </p>
      ) : (
        <ul className="space-y-3">
          {menuItems.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-border bg-accent p-4"
            >
              <p className="text-lg font-bold text-accent-foreground">
                {item.name}
              </p>
              <p className="mt-1 text-base text-accent-foreground">
                {item.price.toLocaleString()}円
              </p>
              {item.note && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {item.note}
                </p>
              )}

              <div className="mt-3 flex gap-2">
                <Link
                  href={`/admin/menu/${item.id}/edit`}
                  className="flex min-h-11 flex-1 items-center justify-center rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground"
                >
                  編集
                </Link>
                <Link
                  href={`/admin/menu/${item.id}/delete`}
                  className="flex min-h-11 flex-1 items-center justify-center rounded-lg border border-red-300 bg-background px-3 text-sm font-medium text-red-600"
                >
                  削除
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
