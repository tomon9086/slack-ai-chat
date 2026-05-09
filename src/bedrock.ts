import {
  BedrockRuntimeClient,
  ConverseCommand,
} from '@aws-sdk/client-bedrock-runtime'

const client = new BedrockRuntimeClient({
  region: process.env.AWS_REGION,
})

export async function invokeModel(userMessage: string): Promise<string> {
  const modelId = process.env.BEDROCK_MODEL_ID!

  const command = new ConverseCommand({
    modelId,
    messages: [
      {
        role: 'user',
        content: [{ text: userMessage }],
      },
    ],
  })

  const response = await client.send(command)

  const content = response.output?.message?.content
  if (!content || content.length === 0) {
    throw new Error('No content in Bedrock response')
  }

  const textBlock = content.find((block) => block.text !== undefined)
  if (!textBlock?.text) {
    throw new Error('No text block in Bedrock response')
  }

  return textBlock.text
}
