import Anthropic from "@anthropic-ai/sdk";
import type { StoreContext } from "./supabase";

const client = new Anthropic();

const NO_CATEGORY = "その他";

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
    model: "claude-haiku-4-5",
    max_tokens: 256,
    thinking: { type: "disabled" },
    system:
      "あなたは美容室のLINE botです。顧客の質問がどのFAQカテゴリに該当するかを判定してください。",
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

const answerFaqTool: Anthropic.Tool = {
  name: "answer_faq",
  description: "店舗情報・FAQに基づいて顧客の質問への回答を作成し、その確信度を自己評価する。",
  input_schema: {
    type: "object",
    properties: {
      answer: {
        type: "string",
        description: "顧客への回答文",
      },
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
  const systemPrompt = `あなたは美容室のLINE公式アカウントの自動応答botです。
以下の店舗情報・FAQに書かれている内容だけを根拠に、顧客の質問に回答してください。
書かれていない内容や推測が必要な質問には confidence: low を返してください。

## 店舗情報
${Object.entries(context.storeInfo)
  .map(([key, value]) => `- ${key}: ${value}`)
  .join("\n")}

## メニュー
${context.menuItems
  .map(
    (item) =>
      `- ${item.name}: ${item.price}円${item.note ? `（${item.note}）` : ""}`
  )
  .join("\n")}

## FAQ
${context.faqs
  .map((faq) => `- Q: ${faq.question}\n  A: ${faq.answer}`)
  .join("\n")}`;

  const response = await client.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 1024,
    thinking: { type: "disabled" },
    system: systemPrompt,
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
