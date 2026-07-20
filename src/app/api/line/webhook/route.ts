import { messagingApi, validateSignature, webhook } from "@line/bot-sdk";
import { getStoreContext, getFaqsByCategory } from "@/lib/supabase";
import { classifyCategory, answerQuestion } from "@/lib/claude";

const channelSecret = process.env.LINE_CHANNEL_SECRET!;
const channelAccessToken = process.env.LINE_CHANNEL_ACCESS_TOKEN!;
const ownerUserId = process.env.LINE_OWNER_USER_ID!;

const client = new messagingApi.MessagingApiClient({ channelAccessToken });

async function replyFallback(replyToken: string, text: string) {
  try {
    await client.replyMessage({
      replyToken,
      messages: [{ type: "text", text }],
    });
  } catch (error) {
    console.error("[line-webhook] failed to send fallback reply", error);
  }
}

async function handleEvent(event: webhook.Event) {
  if (event.type !== "message" || !event.replyToken) return;

  if (event.message.type !== "text") {
    await replyFallback(
      event.replyToken,
      "申し訳ございません、テキストでのご質問にのみ対応しております。"
    );
    return;
  }

  const question = event.message.text;

  try {
    // カテゴリ判定
    const { storeInfo, faqs } = await getStoreContext();
    const categories = [...new Set(faqs.map((faq) => faq.category).filter((c): c is string => !!c))];
    const category = await classifyCategory(question, categories);

    // FAQ検索
    const context = await getFaqsByCategory(storeInfo, category);

    // Claude回答生成
    const result = await answerQuestion(question, context);

    if (result.confidence === "low") {
      await client.replyMessage({
        replyToken: event.replyToken,
        messages: [
          { type: "text", text: "担当者に確認して改めてご連絡いたします。" },
        ],
      });
      await client.pushMessage({
        to: ownerUserId,
        messages: [
          {
            type: "text",
            text: `【確信度: 低】\nお客様: ${event.source?.userId}\n内容: ${question}`,
          },
        ],
      });
      return;
    }

    await client.replyMessage({
      replyToken: event.replyToken,
      messages: [{ type: "text", text: result.answer }],
    });
  } catch (error) {
    console.error("[line-webhook] failed to handle event", error);
    await replyFallback(
      event.replyToken,
      "申し訳ございません、時間をおいて再度お試しください。"
    );
  }
}

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("x-line-signature") ?? "";

  if (!validateSignature(body, channelSecret, signature)) {
    return new Response("invalid signature", { status: 401 });
  }

  const { events } = JSON.parse(body) as webhook.CallbackRequest;

  await Promise.all(
    events.map((event) =>
      handleEvent(event).catch((error) => {
        console.error("[line-webhook] failed to handle event", error);
      })
    )
  );

  return Response.json({});
}
