# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project overview

美容室オーナー向けの LINE 問い合わせ自動応答システム（AIエンジニア講座の模擬案件）。詳細な要件・課題分析・スコープは `requirements.md`、クライアント向け説明は `提案書.md`、内部工数・リスクメモは `内部見積もり.md`、設計〜提案までの経緯は `作業ログ.md` を参照。

Phase 1（現在のスコープ）: FAQ 自動応答のみ。予約受付・顧客カルテ・決済は Phase 2 以降でスコープ外。

## Commands

```bash
npm run dev      # 開発サーバー起動（Turbopack）
npm run build    # プロダクションビルド
npm run start    # ビルド済みアプリの起動
npm run lint      # ESLint（eslint-config-next の core-web-vitals + typescript）
```

単体テストのコマンドは未設定（テスト基盤未導入）。

## Architecture

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4。`src/` ディレクトリ構成、import alias は `@/*` → `./src/*`。

想定アーキテクチャ（`作業ログ.md` より）:

```
顧客 → LINE 公式アカウント → Vercel Functions (Next.js Route Handler) → Claude Sonnet
                ↑                          ↕
           replyMessage               Supabase（faqs / store_info）
                                  ↓（未対応時のみ）
                               オーナー LINE 通知（pushMessage）
```

- **LINE Webhook 受信**: `src/app/api/line/webhook/route.ts` で署名検証・イベント処理を行う。公式SDK `@line/bot-sdk` の `validateSignature` で署名検証、`messagingApi.MessagingApiClient#replyMessage`（配信数カウント外）で応答するためフリープランで要件を満たす。環境変数 `LINE_CHANNEL_SECRET` / `LINE_CHANNEL_ACCESS_TOKEN` / `LINE_OWNER_USER_ID`（オーナー通知先）が必要（`.env.example` 参照）。
- **AI 回答生成**: `src/lib/claude.ts`。`@anthropic-ai/sdk` で `claude-sonnet-5` を使用（要件定義書記載の「Sonnet 4.6」から現行世代に更新）。単純なFAQ照合のため `thinking: {type: "disabled"}` で無効化。`answer_faq` ツールを `tool_choice` で強制し、`{answerable, answer?}` の構造化出力で判定を受け取る。回答できない場合（`answerable: false`）は顧客に定型文を返し、オーナーへ `pushMessage` で質問内容を転送する。環境変数 `ANTHROPIC_API_KEY` が必要。
- **データストア**: Supabase（PostgreSQL）。`src/lib/supabase.ts` の `getStoreContext()` が `store_info`（営業時間・定休日などの key-value）と `faqs`（question/answer/category）を読み取り専用で取得する。RLSを有効化し `anon` ロールに `select` のみ許可（`supabase/schema.sql` 参照）。オーナーは Supabase Studio から直接編集する（管理画面の代わり）。Phase 2 で `reservations` テーブルを追加予定（スキーマは `requirements.md` に記載）。環境変数 `SUPABASE_URL` / `SUPABASE_ANON_KEY` が必要。
- **管理画面**: オーナーが FAQ を更新するための最小限の UI を Next.js 側に用意する方針（Supabase Studio の操作が難しい場合の代替）。未実装。

## Design tokens

配色はホワイト×グリーンをベースに、アクセントでグレーを使う（女性向け・ナチュラルで優しい印象）。`src/app/globals.css` の `:root` / dark mode ブロックで定義し、Tailwind v4 の `@theme inline` でユーティリティクラス化している。

| トークン | 用途 | Light | Dark |
|---|---|---|---|
| `background` / `foreground` | ページ背景・本文文字 | `#ffffff` / `#2e2e2b` | `#1b1f1c` / `#ecefea` |
| `primary` / `primary-hover` / `primary-foreground` | ボタン・主要アクション（グリーン） | `#5f8267` / `#4c6b54` / `#ffffff` | `#7fa588` / `#91b699` / `#142016` |
| `secondary` / `secondary-foreground` | 補助テキスト・アイコン（グレー） | `#9a9a96` / `#2e2e2b` | `#8b8b86` / `#ecefea` |
| `accent` / `accent-foreground` | 淡いグリーンの背景（カード等） | `#eef4ef` / `#2e2e2b` | `#202a22` / `#ecefea` |
| `muted` / `muted-foreground` | 目立たせない背景・説明文 | `#f5f5f4` / `#6b6a63` | `#23261f` / `#b5b4ac` |
| `border` | 区切り線・枠線 | `#e2e6e2` | `#33362f` |

`bg-primary` `text-primary-foreground` `bg-accent` `border-border` のように Tailwind ユーティリティとしてそのまま使う。新しい色を追加する場合もこのトークン体系に乗せる（ハードコードした hex値を直接コンポーネントに書かない）。

命名規則・追加のコーディング規約は未確定。制作の過程で決まったものをこのファイルに随時追記していく。

## Next.js 16 breaking changes

`AGENTS.md` に記載の通り、このプロジェクトの Next.js バージョンは学習データ時点と異なる破壊的変更を含む（例: `middleware` → `proxy` のリネーム）。コードを書く前に `node_modules/next/dist/docs/` の該当ガイドを確認すること。
