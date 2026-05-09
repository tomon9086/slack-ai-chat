import { App, AwsLambdaReceiver } from '@slack/bolt'
import { invokeModel } from './bedrock'
import { parseUserMessage } from './utils'

export const receiver = new AwsLambdaReceiver({
  signingSecret: process.env.SLACK_SIGNING_SECRET!,
})

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  receiver,
})

app.event('app_mention', async ({ event, say }) => {
  const userMessage = parseUserMessage(event.text)
  const reply = await invokeModel(userMessage)
  await say({
    text: reply,
    thread_ts: event.ts,
  })
})

export default app
