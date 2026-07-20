import Link from "next/link";
import { createFaqAction } from "../actions";
import { SubmitButton } from "@/app/admin/_components/SubmitButton";

export default function NewFaqPage() {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-foreground">質問を追加する</h2>

      <form action={createFaqAction} className="space-y-4">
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
            placeholder="例：営業時間を教えてください"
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
            placeholder="例：平日10:00〜19:00、土日祝10:00〜18:00です。"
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
            placeholder="例：営業時間"
            className="min-h-11 w-full rounded-lg border border-border bg-background px-4 text-base text-foreground"
          />
        </div>

        <SubmitButton>追加する</SubmitButton>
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
