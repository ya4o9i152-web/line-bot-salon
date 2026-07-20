import Link from "next/link";
import { getMenuItem } from "@/lib/supabase";
import { updateMenuItemAction } from "../../actions";
import { SubmitButton } from "@/app/admin/_components/SubmitButton";

export default async function EditMenuItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const menuItem = await getMenuItem(id);
  const updateAction = updateMenuItemAction.bind(null, id);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-foreground">メニューを編集</h2>

      <form action={updateAction} className="space-y-4">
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
            defaultValue={menuItem.name}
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
            defaultValue={menuItem.price}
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
            defaultValue={menuItem.note ?? ""}
            className="min-h-11 w-full rounded-lg border border-border px-4 text-base text-foreground"
          />
        </div>

        <SubmitButton>保存する</SubmitButton>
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
