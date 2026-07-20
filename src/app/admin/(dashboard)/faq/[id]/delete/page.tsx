import Link from "next/link";
import { getFaq } from "@/lib/supabase";
import { deleteFaqAction } from "../../actions";
import { SubmitButton } from "@/app/admin/_components/SubmitButton";

export default async function DeleteFaqPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const faq = await getFaq(id);
  const deleteThisFaq = deleteFaqAction.bind(null, id);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-foreground">
        本当に削除しますか？
      </h2>

      <div className="rounded-xl border border-border bg-accent p-4 text-accent-foreground">
        <p className="text-sm text-muted-foreground">この質問を削除します</p>
        <p className="mt-1 font-bold">{faq.question}</p>
      </div>

      <p className="text-sm text-muted-foreground">
        削除すると元に戻せません。よろしければ「削除する」を押してください。
      </p>

      <form action={deleteThisFaq}>
        <SubmitButton>削除する</SubmitButton>
      </form>

      <Link
        href="/admin/faq"
        className="flex min-h-11 items-center justify-center rounded-lg border border-border px-4 text-base font-medium text-foreground"
      >
        キャンセル
      </Link>
    </div>
  );
}
