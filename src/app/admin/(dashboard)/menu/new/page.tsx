import Link from "next/link";
import { createMenuItemAction } from "../actions";
import { SubmitButton } from "@/app/admin/_components/SubmitButton";

export default function NewMenuItemPage() {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-foreground">メニューを追加</h2>

      <form action={createMenuItemAction} className="space-y-4">
        <div className="space-y-1">
          <label
            htmlFor="name"
            className="text-sm font-medium text-foreground"
          >
            メニュー名
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            placeholder="例：カット"
            className="min-h-11 w-full rounded-lg border border-border px-4 text-base text-foreground"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="price"
            className="text-sm font-medium text-foreground"
          >
            価格（円）
          </label>
          <input
            id="price"
            name="price"
            type="number"
            inputMode="numeric"
            min={0}
            required
            placeholder="例：4000"
            className="min-h-11 w-full rounded-lg border border-border px-4 text-base text-foreground"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="note"
            className="text-sm font-medium text-foreground"
          >
            備考（任意）
          </label>
          <input
            id="note"
            name="note"
            type="text"
            placeholder="例：シャンプー・ブロー込み"
            className="min-h-11 w-full rounded-lg border border-border px-4 text-base text-foreground"
          />
        </div>

        <SubmitButton>追加する</SubmitButton>
      </form>

      <Link
        href="/admin/menu"
        className="flex min-h-11 w-full items-center justify-center rounded-lg border border-border px-4 text-base text-foreground"
      >
        キャンセルして一覧に戻る
      </Link>
    </div>
  );
}
