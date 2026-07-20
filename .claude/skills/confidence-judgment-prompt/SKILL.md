---
name: confidence-judgment-prompt
description: Claude Codeがこのプロジェクト（美容室向けLINE Bot）で「AIに構造化判定（分類・確信度評価など）をさせる新しいツールを追加する」または「既存のconfidence判定ロジック（src/lib/claude.ts の classifyCategory / answerQuestion）を調整する」ときに読み込むテンプレート。tool_choice強制・thinking無効化・confidence 3段階の設計原則をまとめる。
---

# 確信度・分類判定プロンプトのパターン

## これは何のためのSkillか

これは **実行中のLINE Botが顧客に対して使うプロンプト** ではない。
Claude Codeがこのプロジェクトの実装作業中に、「AIに構造化判定をさせるコード」を **書く・直す** ときに参照するテンプレートである。

### いつ読み込むべきか

- `src/lib/claude.ts` に新しい判定系関数（分類・確信度評価・要否判定など）を追加するとき
- 既存の `classifyCategory` / `answerQuestion` のプロンプト文言・confidenceの扱いを調整するとき
- 「AIに◯◯かどうか判定させたい」「自由文じゃなくてちゃんと分岐できる形で結果を返したい」という要望が出たとき
- 新しいFAQ以外の機能（例: 予約可否判定、キャンセル理由分類など Phase 2以降）で同種の判定ツールを追加するとき

`src/lib/claude.ts` 自体の中身を書き換える判断はこのSkillの対象外。この文書はパターンの説明であり、実装そのものはタスクごとに指示に従うこと。

## 参照実装: `src/lib/claude.ts`

このプロジェクトには2つの判定関数がすでにある。新しい判定ツールを作るときはこれらを写経元にする。

### 1. `classifyCategory(question, categories)` — 分類判定

```ts
function buildClassifyCategoryTool(categories: string[]): Anthropic.Tool {
  return {
    name: "classify_category",
    description: "顧客の質問がどのFAQカテゴリに該当するかを判定する。",
    input_schema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          enum: [...categories, NO_CATEGORY],
          description: "最も近いカテゴリ。どれにも該当しない場合は「その他」",
        },
      },
      required: ["category"],
    },
  };
}

export async function classifyCategory(
  question: string,
  categories: string[]
): Promise<string | null> {
  const response = await client.messages.create({
    model: "claude-haiku-4-5", // 分類のみの単純タスクなのでHaiku（速度・コスト優先）
    max_tokens: 256,
    thinking: { type: "disabled" },
    system: "あなたは美容室のLINE botです。顧客の質問がどのFAQカテゴリに該当するかを判定してください。",
    tools: [buildClassifyCategoryTool(categories)],
    tool_choice: { type: "tool", name: "classify_category" },
    messages: [{ role: "user", content: question }],
  });

  const toolUse = response.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );
  if (!toolUse) throw new Error("classify_category tool was not called");

  const { category } = toolUse.input as { category: string };
  return category === NO_CATEGORY ? null : category;
}
```

### 2. `answerQuestion(question, context)` — 確信度付き回答生成

```ts
const answerFaqTool: Anthropic.Tool = {
  name: "answer_faq",
  description: "店舗情報・FAQに基づいて顧客の質問への回答を作成し、その確信度を自己評価する。",
  input_schema: {
    type: "object",
    properties: {
      answer: { type: "string", description: "顧客への回答文" },
      confidence: {
        type: "string",
        enum: ["high", "medium", "low"],
        description:
          "店舗情報・FAQの内容だけでこの回答が正しいと言える確信度。書かれていない内容や推測が必要な場合は low",
      },
    },
    required: ["answer", "confidence"],
  },
};

export async function answerQuestion(
  question: string,
  context: StoreContext
): Promise<{ answer: string; confidence: "high" | "medium" | "low" }> {
  const response = await client.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 1024,
    thinking: { type: "disabled" },
    system: systemPrompt, // 店舗情報・FAQを埋め込んだシステムプロンプト
    tools: [answerFaqTool],
    tool_choice: { type: "tool", name: "answer_faq" },
    messages: [{ role: "user", content: question }],
  });

  const toolUse = response.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );
  if (!toolUse) throw new Error("answer_faq tool was not called");

  return toolUse.input as { answer: string; confidence: "high" | "medium" | "low" };
}
```

## パターンの要点

### なぜ自由文パースではなく `tool_choice` で単一ツールを強制するのか

AIに「categoryだけ答えて」「JSONで返して」と自然文で指示しても、余計な前置き・説明・マークダウンのコードブロックなどが混ざり、`JSON.parse` や正規表現でのパースが崩れるリスクがある。

`tool_choice: { type: "tool", name: "..." }` で単一ツールの呼び出しを強制すると、Claudeは必ずそのツールの `input_schema` に適合したJSONを `tool_use` ブロックの `input` として返す。これにより：

- パースが失敗する余地がなくなる（型崩れ・自由文混入を防ぐ）
- `enum` で許可される値の集合をスキーマレベルで固定できる（例: `category` は既存カテゴリ＋「その他」のみ、`confidence` は `high/medium/low` のみ）
- コード側は `response.content.find(block => block.type === "tool_use")` の `input` を型アサーションで受け取るだけで、**判定結果を確実に分岐させられる**

→ 「判定結果をコードで確実に分岐させる」ことが目的なら、自由文生成ではなく必ずこのパターンを使う。

### なぜ `thinking: { type: "disabled" }` にしているのか

分類判定・確信度評価は、店舗情報・FAQという有限の入力から選択肢を選ぶだけの単純なタスクであり、複雑な多段推論は不要。thinkingを有効にするとレイテンシとトークンコストが増える。

このプロジェクトは月額コストを抑える方針があるため、**単純な判定・分類タスクではthinkingを無効化してコスト・レイテンシを優先する**のが既定。複雑な推論が必要な機能（例: 将来的に複数FAQを横断した要約など）を追加する場合のみ、thinking有効化を検討する。

### モデルの選び方: タスクの重さで階層分けする

`classifyCategory`（固定の選択肢から1つを選ぶだけ）は `claude-haiku-4-5`、`answerQuestion`（自然な回答文を生成し確信度を自己評価する）は `claude-sonnet-5`、という階層分けをしている。実測（`npm run test:webhook`）でカテゴリ判定をHaikuに変えるだけでWebhook応答時間が平均6.8秒→3.6秒まで改善した。

判断基準:
- **選択肢固定の分類・判定**（enum から1つ選ぶだけ、自然文生成を伴わない）→ Haiku
- **顧客に見せる自然文を生成する、または確信度のような品質に関わる自己評価をする**→ Sonnet（品質を優先）

新しい判定ツールを追加するときも、まず「これは選択肢を選ぶだけか、文章生成を伴うか」で判断し、前者ならHaikuを既定にする。モデルの変更は顧客への応答品質に影響しうるため、既存の判定ロジックのモデルを変更する場合はユーザーに確認してから行うこと（挙動が変わる切替は事前確認する、というこのユーザーの一般的な方針）。

### confidenceを3段階にしている理由と扱い方

`answer_faq` の `confidence` は `high` / `medium` / `low` の3段階。

- **high**: 店舗情報・FAQの記載から明確に回答できる → そのまま顧客に返信してよい
- **medium**: おおむね記載通りだが多少の解釈・補完が入る → 顧客に返信してよい（ただし将来的にログで精度をモニタリングする余地を残す）
- **low**: 店舗情報・FAQに書かれていない内容・推測が必要 → **顧客には絶対に見せない**。定型文（「担当者に確認します」等）を返し、オーナーへ `pushMessage` でエスカレーションする

3段階にしている理由は、2値（answerable/not）だと「書いてあるけど言い回しがやや不確か」なケースを無理に丸めてしまい、精度改善の余地が見えなくなるため。3段階なら「lowだけ絶対にブロックする」という安全側のルールと、「high/mediumの精度差を将来観察する」という改善余地を両立できる。

新しい判定ツールでconfidence的な出力を設計する場合も、**「これ以下は絶対に顧客に出さない」という明確なカットライン（このプロジェクトでは low）を1つ設ける**ことを基本方針にする。段階を増やす場合も、カットラインの位置を必ず明記すること。

### プロンプト設計の原則: 与えられた情報以外に答えない

`answerQuestion` のシステムプロンプトは「店舗情報・FAQに書かれている内容だけを根拠に回答し、書かれていない内容や推測が必要な質問には confidence: low を返す」ことを明示的に指示している。

これは、LLMが一般常識やハルシネーションで「それっぽい」回答を生成し、店舗の実態と異なる情報（営業時間・価格・キャンセルポリシー等）を顧客に伝えてしまう事故を防ぐための、意図的な制約。

新しい判定・回答系ツールを書くときも、システムプロンプトに以下を必ず含める：

1. 判定・回答の根拠にしてよい情報源を明示的に列挙する（「以下の◯◯に書かれている内容だけを根拠にする」）
2. 根拠が不十分・推測が必要な場合に何を返すべきかを明示する（confidence: low、あるいは該当するフォールバック値）
3. 「わからない」を出すこと自体を失敗ではなく正しい挙動として扱う指示にする（自信満々の誤答より、lowを返してエスカレーションさせる方が安全）

## 新しい判定ツールを追加するときのテンプレート

新しい判定・分類・確信度評価系の関数を追加するときは、以下の4ステップで実装する。

```ts
// 1. ツール定義: 判定結果のスキーマを input_schema で固定する
//    - enumで許可値を絞る（自由文にしない）
//    - 「不確か/該当なし」を表す値を必ず用意する（NO_CATEGORY, confidence: "low" 相当）
const myJudgmentTool: Anthropic.Tool = {
  name: "my_judgment",
  description: "〈何を判定するツールか〉",
  input_schema: {
    type: "object",
    properties: {
      // 判定結果のフィールドをenumや型で厳密に定義する
    },
    required: [/* 必須フィールド */],
  },
};

// 2. tool_choiceで単一ツール呼び出しを強制し、thinkingは単純タスクなら無効化する
export async function myJudgment(/* 入力 */) {
  const response = await client.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 256, // タスクの複雑さに応じて調整
    thinking: { type: "disabled" }, // 単純な判定タスクの既定値
    system: "〈判定の根拠にしてよい情報源と、不確かな場合の既定挙動を明示するプロンプト〉",
    tools: [myJudgmentTool],
    tool_choice: { type: "tool", name: "my_judgment" },
    messages: [{ role: "user", content: /* 入力 */ }],
  });

  // 3. tool_useブロックを取り出す（見つからない場合はエラーにする＝サイレント失敗させない）
  const toolUse = response.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );
  if (!toolUse) throw new Error("my_judgment tool was not called");

  // 4. inputを型アサーションでパースし、呼び出し元で確実に分岐できる形にする
  return toolUse.input as { /* 判定結果の型 */ };
}
```

このテンプレートに従えば、判定ロジックを追加・修正する際に「自由文パースの脆さ」「不要なthinkingコスト」「不確かな回答の混入」という3つの事故を構造的に避けられる。
