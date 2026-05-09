# development.md

開発に必要な手順をまとめる。

---

## ドキュメント管理ルール

| ファイル | 目的 |
|---|---|
| `docs/plan.md` | 実装計画を対話しながら整理するメモ。設計の議論・選択肢・決定理由を記録する |
| `docs/spec.md` | `plan.md` をもとに確定した仕様をまとめる。コードの真実の情報源 |
| `docs/todo.md` | TODOリスト。完了したセクションは削除していく |
| `docs/development.md` | このファイル。開発手順全般 |
| `docs/knowledge.md` | プロジェクト固有ではないナレッジの蓄積 |

- `docs/todo.md` は完了したセクションを随時削除する
- `docs/spec.md` は確定した仕様のみ記載し、検討中は `plan.md` に置く

---

## 前提条件

- Node.js v20 以上
- AWS CLI が設定済み（Bedrock を呼び出せるプロファイル）
- Slack アプリが作成済みで Bot Token・Signing Secret を取得済み

---

## セットアップ

```bash
pnpm install
```

環境変数を設定する（`.env.example` をコピーして編集）：

```bash
cp .env.example .env
# .env に各値を記入
```

---

## ビルド

```bash
pnpm run build
```

`dist/index.js` に単一バンドルファイルが生成される。esbuild を使用しており高速。

---

## ローカル動作確認

`src/local.ts` でローカル HTTP サーバーを起動し、ngrok でトンネリングして Slack からイベントを受け取る。

### 手順

1. `.env` を用意する（未作成なら `.env.example` をコピーして編集）

2. ローカルサーバーを起動する

   ```bash
   pnpm run dev
   # ⚡️ Local Bolt server is running on http://localhost:3000
   ```

3. 別ターミナルで ngrok を起動する（未インストールの場合は `brew install ngrok`）

   ```bash
   ngrok http 3000
   ```

   表示された `https://<id>.ngrok-free.app` をコピーする。

4. Slack アプリの設定画面（https://api.slack.com/apps）を開く

   - **Event Subscriptions** → Request URL を `https://<id>.ngrok-free.app/slack/events` に更新して保存

5. Slack でボットをメンションして動作確認する

---

## Lambda へのデプロイ

インフラ（Lambda 関数の作成・IAM ロール等）は別リポジトリの Terraform で管理。
ここでは Lambda へのコードアップロードのみ扱う。

### 手順

1. ビルドする

   ```bash
   pnpm run build
   ```

   `dist/index.js` が生成される。

2. zip にまとめる

   ```bash
   zip -j dist/function.zip dist/index.js
   ```

3. Lambda 関数コードを更新する

   ```bash
   aws lambda update-function-code \
     --function-name <Lambda関数名> \
     --zip-file fileb://dist/function.zip
   ```

   AWS CLI のプロファイルを指定する場合は `--profile <プロファイル名>` を追加する。

4. デプロイ完了を確認する

   ```bash
   aws lambda get-function-configuration \
     --function-name <Lambda関数名> \
     --query 'LastUpdateStatus'
   ```

   `"Successful"` が返れば完了。

---

## 環境変数（Lambda）

| 変数名 | 説明 |
|---|---|
| `SLACK_BOT_TOKEN` | Slack Bot トークン（`xoxb-...`） |
| `SLACK_SIGNING_SECRET` | Slack アプリの署名シークレット |
| `BEDROCK_MODEL_ID` | 使用する Bedrock モデル ID |
| `AWS_REGION` | Bedrock を呼び出すリージョン |

詳細は `docs/spec.md` を参照。
