import Link from "next/link";
import { listConversationLogs, type ConversationLog } from "@/lib/supabase";

const PAGE_SIZE = 30;

function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  const parts = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";

  return `${get("year")}/${get("month")}/${get("day")} ${get("hour")}:${get("minute")}`;
}

// LINEのユーザーIDは個人情報に近いため、末尾の一部だけを表示する
function maskLineUserId(lineUserId: string | null): string | null {
  if (!lineUserId) return null;
  const tail = lineUserId.slice(-4);
  return `••••${tail}`;
}

function ConfidenceBadge({ confidence }: { confidence: string | null }) {
  if (confidence !== "low") return null;
  return (
    <span className="inline-flex min-h-6 items-center rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
      担当者に確認中
    </span>
  );
}

function LogCard({ log }: { log: ConversationLog }) {
  const maskedUserId = maskLineUserId(log.line_user_id);

  return (
    <li className="rounded-xl border border-border bg-accent p-4 text-accent-foreground">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          {formatDateTime(log.created_at)}
          {maskedUserId && <span className="ml-2">お客様: {maskedUserId}</span>}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {log.category && (
            <span className="inline-flex min-h-6 items-center rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
              {log.category}
            </span>
          )}
          <ConfidenceBadge confidence={log.confidence} />
        </div>
      </div>

      <div className="mt-3 space-y-2">
        <p className="text-sm">
          <span className="font-bold">お客様からの質問</span>
          <br />
          {log.question}
        </p>
        <p className="text-sm">
          <span className="font-bold">Botの回答</span>
          <br />
          {log.answer}
        </p>
      </div>
    </li>
  );
}

export default async function LogsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const parsedPage = Number.parseInt(rawPage ?? "0", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 0;

  const { logs, hasMore } = await listConversationLogs(page * PAGE_SIZE, PAGE_SIZE);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        お客様とBotのこれまでのやり取りを確認できます。
      </p>

      {logs.length === 0 ? (
        <div className="rounded-xl border border-border bg-muted px-4 py-10 text-center text-sm text-muted-foreground">
          まだやり取りの記録がありません
        </div>
      ) : (
        <ul className="space-y-3">
          {logs.map((log) => (
            <LogCard key={log.id} log={log} />
          ))}
        </ul>
      )}

      {(page > 0 || hasMore) && (
        <div className="flex items-center justify-between gap-3 pt-2">
          {page > 0 ? (
            <Link
              href={`/admin/logs?page=${page - 1}`}
              className="flex min-h-11 flex-1 items-center justify-center rounded-lg border border-border px-3 text-sm text-foreground"
            >
              前の30件
            </Link>
          ) : (
            <span className="flex-1" />
          )}
          {hasMore && (
            <Link
              href={`/admin/logs?page=${page + 1}`}
              className="flex min-h-11 flex-1 items-center justify-center rounded-lg bg-primary px-3 text-sm text-primary-foreground"
            >
              次の30件
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
