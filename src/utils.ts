/**
 * Slack のメンション文字列 (<@UXXXXXXXX>) を除去してユーザーメッセージを抽出する
 */
export function parseUserMessage(text: string): string {
  return text.replace(/<@[^>]+>/g, '').trim()
}
