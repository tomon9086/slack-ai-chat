import { App, AwsLambdaReceiver } from '@slack/bolt'
import { invokeModel } from './bedrock'

export const receiver = new AwsLambdaReceiver({
  signingSecret: process.env.SLACK_SIGNING_SECRET!,
})

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  receiver,
})

app.event('app_mention', async ({ event, say }) => {
  const userMessage = event.text.replace(/<@[^>]+>/g, '').trim()
  const reply = await invokeModel(userMessage)
  await say({
    text: reply,
    thread_ts: event.ts,
  })
})

export default app
