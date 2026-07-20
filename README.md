# LINE Bot + AI 自動応答（美容室向け・模擬案件）

美容室オーナー向けの LINE 問い合わせ自動応答システム。詳細は `requirements.md` / `提案書.md` を参照。

## 技術スタック

- Next.js 16（App Router） + TypeScript + Tailwind CSS v4
- Vercel Functions（デプロイ先）
- Supabase（PostgreSQL）— FAQ・店舗情報の保存
- Claude Sonnet（Anthropic）— 自動応答生成
- LINE Messaging API（既存の公式アカウント）

## セットアップ

```bash
npm install
npm run dev
```

http://localhost:3000 で確認。

## ディレクトリ構成（予定）

```
src/app/
  api/line/webhook/route.ts  # LINE Webhook 受信・署名検証・自動応答
  admin/                      # FAQ・店舗情報の管理画面
src/lib/
  line.ts                     # LINE Messaging API ラッパー
  claude.ts                   # Claude API 連携
  supabase.ts                 # Supabase クライアント
```

## 関連ドキュメント

- `requirements.md` — 要件定義書
- `提案書.md` — クライアント向け提案書
- `内部見積もり.md` — 内部工数・収支メモ
- `作業ログ.md` — 設計〜提案までの作業ログ
- `system-diagram.svg` — システム構成図
