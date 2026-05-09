# knowledge.md

プロジェクト固有ではないナレッジの蓄積。

---

## Slack Bolt on AWS Lambda

### AwsLambdaReceiver

`@slack/bolt` は `AwsLambdaReceiver` を公式サポートしており、Lambda ハンドラーとして直接使える。

```ts
import { App, AwsLambdaReceiver } from '@slack/bolt';

const receiver = new AwsLambdaReceiver({
  signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  receiver,
});

export const handler = async (event, context, callback) => {
  const handler = await receiver.start();
  return handler(event, context, callback);
};
```

### 3 秒タイムアウト問題

Slack は Event API のレスポンスを 3 秒以内に要求する。Bedrock の推論がこれを超えることがある。

**対処法：`ack()` を即座に返し、非同期で処理する**

```ts
app.event('app_mention', async ({ event, say, ack }) => {
  await ack(); // 即座に 200 OK を返す
  const reply = await callBedrock(event.text);
  await say(reply);
});
```

> 注意：`AwsLambdaReceiver` の場合、`ack()` は HTTP レスポンスを返すため、
> `ack()` 後に `say()` を呼ぶ場合は Lambda のタイムアウト設定も適切に伸ばす必要がある。

---

## AWS Bedrock Runtime

### Converse API

モデル非依存のチャットインターフェース。Claude・Titan・Llama など対応モデルで同一コードが使える。

```ts
import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';

const client = new BedrockRuntimeClient({ region: process.env.AWS_REGION });

const response = await client.send(new ConverseCommand({
  modelId: process.env.BEDROCK_MODEL_ID,
  messages: [
    { role: 'user', content: [{ text: userMessage }] },
  ],
}));

const reply = response.output?.message?.content?.[0]?.text ?? '';
```

### IAM 権限

Lambda の実行ロールに以下のポリシーが必要：

```json
{
  "Effect": "Allow",
  "Action": ["bedrock:InvokeModel"],
  "Resource": "arn:aws:bedrock:<region>::foundation-model/<model-id>"
}
```

---

## esbuild による TypeScript バンドル

Lambda 用に単一 JS ファイルへバンドルする。

```js
// build.mjs
import { build } from 'esbuild';

await build({
  entryPoints: ['src/index.ts'],
  bundle: true,
  platform: 'node',
  target: 'node20',
  outfile: 'dist/index.js',
  external: ['@aws-sdk/*'], // Lambda ランタイムに同梱されているので除外
});
```

- `@aws-sdk/*` は Lambda Node.js ランタイムに含まれているため `external` に指定してバンドルサイズを削減できる
- ただし Lambda にバンドルする AWS SDK のバージョンはランタイム依存になるため、バージョンを固定したい場合はバンドルに含める

---

## Slack アプリ設定

### 必要な OAuth スコープ（Bot Token Scopes）

| スコープ | 用途 |
|---|---|
| `app_mentions:read` | メンションイベントの受信 |
| `chat:write` | メッセージの送信 |

### Event Subscriptions

- Request URL に API Gateway のエンドポイントを設定
- Subscribe to bot events に `app_mention` を追加
