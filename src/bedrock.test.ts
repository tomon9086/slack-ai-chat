import { describe, it, expect, vi, beforeEach } from 'vitest'

// vi.hoisted で mockSend を vi.mock ファクトリより先に定義する
const mockSend = vi.hoisted(() => vi.fn())

vi.mock('@aws-sdk/client-bedrock-runtime', () => ({
  // eslint-disable-next-line prefer-arrow-callback
  BedrockRuntimeClient: vi.fn(function () {
    return { send: mockSend }
  }),
  ConverseCommand: vi.fn(),
}))

import { invokeModel } from './bedrock'

beforeEach(() => {
  vi.clearAllMocks()
  process.env.AWS_REGION = 'us-east-1'
  process.env.BEDROCK_MODEL_ID = 'anthropic.claude-3-haiku-20240307-v1:0'
})

describe('invokeModel', () => {
  it('正常なレスポンスからテキストを返す', async () => {
    mockSend.mockResolvedValue({
      output: {
        message: {
          content: [{ text: 'こんにちは！' }],
        },
      },
    })

    const result = await invokeModel('こんにちは')
    expect(result).toBe('こんにちは！')
  })

  it('content が空のとき例外を投げる', async () => {
    mockSend.mockResolvedValue({
      output: { message: { content: [] } },
    })

    await expect(invokeModel('hello')).rejects.toThrow('No content in Bedrock response')
  })

  it('text ブロックがないとき例外を投げる', async () => {
    mockSend.mockResolvedValue({
      output: { message: { content: [{ image: {} }] } },
    })

    await expect(invokeModel('hello')).rejects.toThrow('No text block in Bedrock response')
  })

  it('ConverseCommand に正しい modelId とメッセージが渡される', async () => {
    mockSend.mockResolvedValue({
      output: { message: { content: [{ text: 'ok' }] } },
    })

    await invokeModel('テスト入力')

    const { ConverseCommand } = await import('@aws-sdk/client-bedrock-runtime')
    expect(vi.mocked(ConverseCommand)).toHaveBeenCalledWith(
      expect.objectContaining({
        modelId: 'anthropic.claude-3-haiku-20240307-v1:0',
        messages: [
          { role: 'user', content: [{ text: 'テスト入力' }] },
        ],
      }),
    )
  })
})
