# CLAUDE.md

このファイルは AI アシスタント（GitHub Copilot / Claude）向けのプロジェクト説明と運用ルールをまとめたものです。

## プロジェクト概要

Slack から AWS Bedrock の LLM とチャットできる Slack Bot。
AWS Lambda 上で動作し、Slack Bolt（TypeScript）で実装する。

## ドキュメント管理ルール

| ファイル | 目的 |
|---|---|
| `docs/plan.md` | 実装計画を対話しながら整理するメモ。設計の議論・選択肢・決定理由を記録する |
| `docs/spec.md` | `plan.md` をもとに確定した仕様をまとめる。コードの真実の情報源 |
| `docs/todo.md` | TODOリスト。完了したセクションは削除していく |
| `docs/development.md` | ローカル開発・ビルド・デプロイなど開発に必要な手順をまとめる |
| `docs/knowledge.md` | プロジェクト固有ではないナレッジ（ライブラリの使い方・AWS の仕様など）の蓄積 |

### 運用ポリシー

- `docs/todo.md` は完了したセクションを随時削除する（済みタスクは残さない）
- `docs/spec.md` は実装が確定したものだけを記載し、検討中の事項は `plan.md` に置く
- このファイル（CLAUDE.md）と `docs/development.md` の両方にこの管理ルールを記載する

## インフラ

インフラ（Lambda・IAM・API Gateway 等）は別リポジトリで Terraform 管理。このリポジトリでは関心外。
