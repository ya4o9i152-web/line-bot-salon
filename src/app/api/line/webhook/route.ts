import { messagingApi, validateSignature, webhook } from "@line/bot-sdk";
import { getStoreContext, filterFaqsByCategory, logConversation } from "@/lib/supabase";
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

function logAsync(entry: {
  line_user_id: string | null;
  question: string;
  answer: string;
  confidence: string | null;
  category: string | null;
}) {
  logConversation(entry).catch((error) =>
    console.error("[line-webhook] failed to log conversation", error)
  );
}

async function handleEvent(event: webhook.Event) {
  if (event.type !== "message" || !event.replyToken) return;

  const lineUserId = event.source?.userId ?? null;

  if (event.message.type !== "text") {
    const answer = "申し訳ございません、テキストでのご質問にのみ対応しております。";
    await replyFallback(event.replyToken, answer);
    logAsync({
      line_user_id: lineUserId,
      question: "（テキスト以外のメッセージ）",
      answer,
      confidence: null,
      category: null,
    });
    return;
  }

  const question = event.message.text;
  let category: string | null = null;

  try {
    // カテゴリ判定
    const storeContext = await getStoreContext();
    const categories = [...new Set(storeContext.faqs.map((faq) => faq.category).filter((c): c is string => !!c))];
    category = await classifyCategory(question, categories);

    // FAQ検索（取得済みのFAQをカテゴリで絞り込むだけ。DBへの再問い合わせはしない）
    const context = filterFaqsByCategory(storeContext, category);

    // Claude回答生成
    const result = await answerQuestion(question, context);

    if (result.confidence === "low") {
      const answer = "担当者に確認して改めてご連絡いたします。";
      await client.replyMessage({
        replyToken: event.replyToken,
        messages: [{ type: "text", text: answer }],
      });
      await client.pushMessage({
        to: ownerUserId,
        messages: [
          {
            type: "text",
            text: `【確信度: 低】\nお客様: ${lineUserId}\n内容: ${question}`,
          },
        ],
      });
      logAsync({
        line_user_id: lineUserId,
        question,
        answer,
        confidence: result.confidence,
        category,
      });
      return;
    }

    await client.replyMessage({
      replyToken: event.replyToken,
      messages: [{ type: "text", text: result.answer }],
    });
    logAsync({
      line_user_id: lineUserId,
      question,
      answer: result.answer,
      confidence: result.confidence,
      category,
    });
  } catch (error) {
    console.error("[line-webhook] failed to handle event", error);
    const answer = "申し訳ございません、時間をおいて再度お試しください。";
    await replyFallback(event.replyToken, answer);
    logAsync({
      line_user_id: lineUserId,
      question,
      answer,
      confidence: null,
      category,
    });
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
