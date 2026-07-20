import Link from "next/link";
import { getFaq } from "@/lib/supabase";
import { updateFaqAction } from "../../actions";
import { SubmitButton } from "@/app/admin/_components/SubmitButton";

export default async function EditFaqPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const faq = await getFaq(id);
  const updateThisFaq = updateFaqAction.bind(null, id);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-foreground">質問を編集する</h2>

      <form action={updateThisFaq} className="space-y-4">
        <div className="space-y-1">
          <label
            htmlFor="question"
            className="block text-sm font-medium text-foreground"
          >
            質問
          </label>
          <input
            id="question"
            name="question"
            type="text"
            required
            defaultValue={faq.question}
            className="min-h-11 w-full rounded-lg border border-border bg-background px-4 text-base text-foreground"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="answer"
            className="block text-sm font-medium text-foreground"
          >
            答え
          </label>
          <textarea
            id="answer"
            name="answer"
            required
            rows={5}
            defaultValue={faq.answer}
            className="min-h-28 w-full rounded-lg border border-border bg-background px-4 py-3 text-base text-foreground"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="category"
            className="block text-sm font-medium text-foreground"
          >
            カテゴリ（任意）
          </label>
          <input
            id="category"
            name="category"
            type="text"
            defaultValue={faq.category ?? ""}
            className="min-h-11 w-full rounded-lg border border-border bg-background px-4 text-base text-foreground"
          />
        </div>

        <SubmitButton>保存する</SubmitButton>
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
