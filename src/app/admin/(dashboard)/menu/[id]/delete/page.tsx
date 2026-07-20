import Link from "next/link";
import { getMenuItem } from "@/lib/supabase";
import { deleteMenuItemAction } from "../../actions";
import { SubmitButton } from "@/app/admin/_components/SubmitButton";

export default async function DeleteMenuItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const menuItem = await getMenuItem(id);
  const deleteAction = deleteMenuItemAction.bind(null, id);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-foreground">本当に削除しますか？</h2>

      <div className="rounded-xl border border-border bg-accent p-4">
        <p className="text-lg font-bold text-accent-foreground">
          {menuItem.name}
        </p>
        <p className="mt-1 text-base text-accent-foreground">
          {menuItem.price.toLocaleString()}円
        </p>
        {menuItem.note && (
          <p className="mt-1 text-sm text-muted-foreground">
            {menuItem.note}
          </p>
        )}
      </div>

      <p className="text-sm text-muted-foreground">
        削除すると元に戻せません。よろしければ「削除する」を押してください。
      </p>

      <form action={deleteAction}>
        <SubmitButton>削除する</SubmitButton>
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
