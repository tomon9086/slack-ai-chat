# plan.md

実装計画を対話しながら整理するメモ。設計の議論・選択肢・決定理由を記録する。

---

## 背景・目的

Slack から AWS Bedrock 上の LLM とチャットできる Bot を作る。

---

## 基本フロー（決定）

```
Slack イベント
  → API Gateway（別リポジトリ Terraform 管理）
  → Lambda（このリポジトリ）
    → Slack Bolt でイベント受信・検証
    → Bedrock Runtime でモデル呼び出し
    → Slack API へレスポンス返却
```

---

## 技術選定

### 言語：TypeScript（決定）

- 慣れているため生産性が高い
- トランスパイルは **esbuild** で解決する
  - 設定がシンプル（設定ファイルほぼ不要）
  - ビルドが高速
  - Lambda 用の単一 JS ファイルへのバンドルが容易
  - `ts-node` で開発時実行も可能

### Slack SDK：`@slack/bolt`（決定）

- Lambda 向けの `AwsLambdaReceiver` が公式サポートされている
- Slack の署名検証・イベント処理を抽象化してくれる

### AWS SDK：`@aws-sdk/client-bedrock-runtime`（決定）

- `ConverseCommand` API を使用（モデル非依存のチャットインターフェース）
- IAM ロールは Terraform 側で `bedrock:InvokeModel` を付与する想定

---

## 未決定・検討中

### 会話履歴の保持

- Lambda はステートレスのため、会話コンテキストをどこかに持つ必要がある
- 選択肢：
  - DynamoDB（TTL 付きで会話履歴を保存） ← 素直な選択
  - 保持しない（1 ターンのみ）← まず最初はこれで実装してもよい
- **→ 初回実装は会話履歴なし（シングルターン）でスタート**

### Slack の 3 秒タイムアウト問題

- Slack は Event を受信後 3 秒以内にレスポンスを返さないとリトライされる
- Bedrock の応答が 3 秒を超える可能性がある
- 対策：
  1. `ack()` を即座に返し、非同期で処理する（Lambda 内で `respond()` 使用）
  2. Lambda を 2 つに分ける（受信用 + 処理用）
- **→ 方針未決定。初回は `ack()` 即返し + 非同期レスポンスで試す**

### 対応モデル

- まず Claude（anthropic.claude-*）で実装
- モデル ID は環境変数で設定可能にする

---

## インフラについて

別リポジトリで Terraform 管理。このリポジトリでは関心外。
必要なリソース（Lambda, API Gateway, IAM, 環境変数など）は別途 Terraform 側で定義。
