import { login } from "./actions";
import { SubmitButton } from "../_components/SubmitButton";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <form action={login} className="w-full max-w-sm space-y-4">
        <h1 className="text-center text-xl font-bold text-foreground">
          店舗管理画面
        </h1>
        {error && (
          <p className="text-center text-sm text-red-600">
            パスワードが正しくありません。
          </p>
        )}
        <input
          type="password"
          name="password"
          placeholder="パスワード"
          required
          autoFocus
          className="min-h-11 w-full rounded-lg border border-border px-4 text-base text-foreground"
        />
        <SubmitButton>ログイン</SubmitButton>
      </form>
    </div>
  );
}
