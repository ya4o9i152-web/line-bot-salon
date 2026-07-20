import Link from "next/link";
import { listFaqs } from "@/lib/supabase";

// 管理画面は常に最新のデータを表示する必要があるため、静的プリレンダリングを無効化する。
export const dynamic = "force-dynamic";

const UNCATEGORIZED_LABEL = "カテゴリなし";

export default async function FaqListPage() {
  const faqs = await listFaqs();

  const groups = new Map<string, typeof faqs>();
  for (const faq of faqs) {
    const key = faq.category ?? UNCATEGORIZED_LABEL;
    const group = groups.get(key);
    if (group) {
      group.push(faq);
    } else {
      groups.set(key, [faq]);
    }
  }

  return (
    <div className="space-y-4">
      <Link
        href="/admin/faq/new"
        className="flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 text-base font-medium text-primary-foreground"
      >
        ＋質問を追加する
      </Link>

      {faqs.length === 0 && (
        <p className="text-sm text-muted-foreground">
          まだ質問が登録されていません。「質問を追加する」から登録してください。
        </p>
      )}

      {[...groups.entries()].map(([category, items]) => (
        <section key={category} className="space-y-2">
          <h2 className="text-sm font-bold text-muted-foreground">
            {category}
          </h2>
          <ul className="space-y-2">
            {items.map((faq) => (
              <li
                key={faq.id}
                className="rounded-xl border border-border bg-accent p-4 text-accent-foreground"
              >
                <p className="font-bold">{faq.question}</p>
                <p className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap">
                  {faq.answer}
                </p>
                <div className="mt-3 flex gap-2">
                  <Link
                    href={`/admin/faq/${faq.id}/edit`}
                    className="flex min-h-11 flex-1 items-center justify-center rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground"
                  >
                    編集する
                  </Link>
                  <Link
                    href={`/admin/faq/${faq.id}/delete`}
                    className="flex min-h-11 flex-1 items-center justify-center rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground"
                  >
                    削除する
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
