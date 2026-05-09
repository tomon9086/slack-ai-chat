# spec.md

`plan.md` をもとに確定した仕様をまとめる。検討中の事項は `plan.md` に置く。

---

## システム概要

Slack から AWS Bedrock の LLM とチャットできる Slack Bot。

---

## アーキテクチャ

```
Slack イベント
  → API Gateway（Terraform 管理リポジトリで定義）
  → Lambda（このリポジトリ）
    → Slack Bolt（AwsLambdaReceiver）でイベント受信・署名検証
    → Bedrock Runtime（ConverseCommand）でモデル呼び出し
    → Slack API へレスポンス返却
```

---

## 技術スタック

| 項目 | 採用 |
|---|---|
| 言語 | TypeScript |
| ランタイム | Node.js（AWS Lambda） |
| ビルドツール | esbuild |
| Slack SDK | `@slack/bolt` |
| AWS SDK | `@aws-sdk/client-bedrock-runtime` |

---

## 環境変数

| 変数名 | 説明 |
|---|---|
| `SLACK_BOT_TOKEN` | Slack Bot トークン（`xoxb-...`） |
| `SLACK_SIGNING_SECRET` | Slack アプリの署名シークレット |
| `BEDROCK_MODEL_ID` | 使用する Bedrock モデル ID（例：`anthropic.claude-3-5-sonnet-20241022-v2:0`） |
| `AWS_REGION` | Bedrock を呼び出すリージョン（例：`us-east-1`） |

---

## ディレクトリ構成（予定）

```
slack-ai-chat/
├── src/
│   ├── index.ts        # Lambda ハンドラーエントリポイント
│   ├── slack.ts        # Slack Bolt の初期化・イベント登録
│   └── bedrock.ts      # Bedrock クライアントとモデル呼び出し
├── docs/
├── package.json
├── tsconfig.json
├── build.mjs           # esbuild スクリプト
└── CLAUDE.md
```

---

## 制約・方針

- 会話履歴は持たない（シングルターン）※ 将来的に DynamoDB 対応を検討
- Slack の 3 秒タイムアウトへの対応は `ack()` 即返し + 非同期レスポンスで対処
- インフラ（Lambda, IAM, API Gateway 等）は別リポジトリで管理
