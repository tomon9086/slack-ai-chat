import { describe, it, expect } from 'vitest'
import { parseUserMessage } from './utils'

describe('parseUserMessage', () => {
  it('メンションを除去してトリムする', () => {
    expect(parseUserMessage('<@U12345678> こんにちは')).toBe('こんにちは')
  })

  it('複数のメンションを除去する', () => {
    expect(parseUserMessage('<@U12345678> <@U87654321> メッセージ')).toBe('メッセージ')
  })

  it('メンションのみの場合は空文字を返す', () => {
    expect(parseUserMessage('<@U12345678>')).toBe('')
  })

  it('メンションがない場合はそのまま返す', () => {
    expect(parseUserMessage('  hello world  ')).toBe('hello world')
  })

  it('空文字を渡した場合は空文字を返す', () => {
    expect(parseUserMessage('')).toBe('')
  })
})
