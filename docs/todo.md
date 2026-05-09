# todo.md

完了したセクションは削除していく。

---

## セットアップ

- [ ] `package.json` 初期化（`pnpm init`）
- [ ] TypeScript・esbuild・型定義をインストール
  ```
  pnpm add -D typescript esbuild @types/node
  ```
- [ ] `tsconfig.json` 作成
- [ ] `build.mjs`（esbuild スクリプト）作成

## Slack Bolt 実装

- [ ] `@slack/bolt` インストール
- [ ] `AwsLambdaReceiver` を使った Bolt アプリ初期化（`src/slack.ts`）
- [ ] `app_mention` イベントハンドラー実装
- [ ] Lambda ハンドラーエントリポイント作成（`src/index.ts`）

## Bedrock 実装

- [ ] `@aws-sdk/client-bedrock-runtime` インストール
- [ ] `ConverseCommand` を使ったモデル呼び出し実装（`src/bedrock.ts`）
- [ ] 環境変数からモデル ID・リージョンを読み込む

## ローカル開発・動作確認

- [ ] ngrok 等で Slack イベントをローカル Lambda に転送する手順を整備
- [ ] `.env.example` 作成

## ビルド・デプロイ

- [ ] esbuild で単一 JS ファイルへバンドル（`dist/index.js`）
- [ ] `pnpm run build` スクリプト整備
- [ ] Lambda へのデプロイ手順を `docs/development.md` に記載
