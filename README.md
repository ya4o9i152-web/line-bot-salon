# LINE Bot + AI 自動応答（美容室向け・模擬案件）

美容室オーナー向けの LINE 問い合わせ自動応答システム。AIエンジニア講座の模擬案件として、ヒアリング〜要件定義〜提案〜実装〜デプロイまでを一通り作成しました。

**公開URL:** https://line-bot-salon.vercel.app （管理画面は `/admin` 配下、パスワード認証あり）

## この案件でやったこと

- 美容室オーナーへのヒアリングを想定し、課題分析・スコープ定義・技術選定を実施（`requirements.md` / `提案書.md`）
- LINE公式アカウントのWebhookを受け、Claude APIでFAQに回答するBotを実装
- 回答の確信度（高/中/低）をAI自身に自己評価させ、自信のない質問はオーナーへLINEでエスカレーションする設計
- オーナー（非エンジニア・スマホ中心）が自分でFAQ・メニュー・料金を編集できる管理画面を追加
- Vercelへの本番デプロイ、および本番デプロイ時に発生した認証バイパスの脆弱性の発見・修正

## スクリーンショット

| ログイン | ホーム | よくある質問 |
|---|---|---|
| ![ログイン](docs/screenshots/00-login.jpg) | ![ホーム](docs/screenshots/01-home.jpg) | ![FAQ一覧](docs/screenshots/02-faq-list.jpg) |

| メニュー・料金 | お客様とのやり取り |
|---|---|
| ![メニュー](docs/screenshots/04-menu-list.jpg) | ![会話ログ](docs/screenshots/06-logs.jpg) |

## 技術スタック

- **フロントエンド/バックエンド**: Next.js 16（App Router） + TypeScript + Tailwind CSS v4
- **ホスティング**: Vercel
- **データベース**: Supabase（PostgreSQL, RLS）
- **AI**: Anthropic Claude API（`claude-sonnet-5` / `claude-haiku-4-5`、tool useによる構造化出力）
- **外部連携**: LINE Messaging API

## セットアップ

詳細は [`docs/セットアップ手順書.md`](docs/セットアップ手順書.md) を参照してください。

```bash
npm install
cp .env.example .env.local  # 各キーを設定
npm run dev
```

## ディレクトリ構成

```
src/
├── proxy.ts                      # /admin の認証ガード
├── lib/
│   ├── claude.ts                 # カテゴリ判定・回答生成（Claude API）
│   └── supabase.ts               # DB読み書き（anon / service role）
└── app/
    ├── api/line/webhook/route.ts # LINE Webhook受信
    └── admin/                    # 管理画面（FAQ・メニュー・会話ログ）
```

## ドキュメント

- [`requirements.md`](requirements.md) — 要件定義書
- [`提案書.md`](提案書.md) — クライアント向け提案書
- [`作業ログ.md`](作業ログ.md) — 設計〜提案までの作業ログ
- [`進捗管理.md`](進捗管理.md) — 実装フェーズの進捗管理メモ
- [`docs/セットアップ手順書.md`](docs/セットアップ手順書.md) — 開発環境構築・デプロイ手順（引き継ぎ用）
- [`docs/運用マニュアル.md`](docs/運用マニュアル.md) — オーナー向け操作ガイド
- [`docs/技術ドキュメント.md`](docs/技術ドキュメント.md) — システム構成・DB設計・API仕様
