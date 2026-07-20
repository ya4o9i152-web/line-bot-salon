#!/usr/bin/env node
import { createHmac, randomBytes } from "node:crypto";

const baseUrl = process.env.WEBHOOK_TEST_URL ?? "http://localhost:3001";
const count = Number(process.argv[2] ?? 1);
const question = process.argv[3] ?? "営業時間を教えてください";
const thresholdMs = Number(process.env.WEBHOOK_TEST_THRESHOLD_MS ?? 3000);

const channelSecret = process.env.LINE_CHANNEL_SECRET;
if (!channelSecret) {
  console.error(
    "LINE_CHANNEL_SECRET が読み込めていません。`npm run test:webhook` の形で実行してください。"
  );
  process.exit(1);
}

function buildPayload(text) {
  return JSON.stringify({
    destination: "Ufakedestination0000000000000000",
    events: [
      {
        type: "message",
        message: {
          type: "text",
          id: randomBytes(8).toString("hex"),
          text,
        },
        webhookEventId: randomBytes(16).toString("hex"),
        deliveryContext: { isRedelivery: false },
        timestamp: Date.now(),
        source: {
          type: "user",
          userId: `U${randomBytes(16).toString("hex")}`,
        },
        replyToken: randomBytes(16).toString("hex"),
        mode: "active",
      },
    ],
  });
}

function sign(body) {
  return createHmac("sha256", channelSecret).update(body).digest("base64");
}

async function runOnce(text) {
  const body = buildPayload(text);
  const signature = sign(body);
  const start = performance.now();
  const res = await fetch(`${baseUrl}/api/line/webhook`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Line-Signature": signature,
    },
    body,
  });
  const elapsedMs = performance.now() - start;
  await res.text();
  return { status: res.status, elapsedMs };
}

const results = [];
for (let i = 0; i < count; i++) {
  const result = await runOnce(question);
  results.push(result);
  const pass = result.status === 200 && result.elapsedMs <= thresholdMs;
  console.log(
    `[${i + 1}/${count}] status=${result.status} time=${result.elapsedMs.toFixed(0)}ms ${pass ? "OK" : "NG"}`
  );
}

const times = results.map((r) => r.elapsedMs);
const avg = times.reduce((a, b) => a + b, 0) / times.length;
const max = Math.max(...times);
const okCount = results.filter(
  (r) => r.status === 200 && r.elapsedMs <= thresholdMs
).length;

console.log("---");
console.log(
  `平均: ${avg.toFixed(0)}ms / 最大: ${max.toFixed(0)}ms / 閾値: ${thresholdMs}ms`
);
console.log(`${okCount}/${count} 件が閾値以内`);
console.log(
  "注: これはWebhook受信〜DB検索・AI判定・LINE API呼び出しまでのサーバー内処理時間です。" +
    "リプライトークンはテスト用の値なのでLINEへの実配信自体は失敗しますが、時間のかかる処理（DB+AI）の計測には十分使えます。"
);

if (okCount < count) process.exit(1);
