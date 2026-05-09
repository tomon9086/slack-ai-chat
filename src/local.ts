import 'dotenv/config'
import { App, ExpressReceiver } from '@slack/bolt'
import { invokeModel } from './bedrock'
import { parseUserMessage } from './utils'

const receiver = new ExpressReceiver({
  signingSecret: process.env.SLACK_SIGNING_SECRET!,
})

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  receiver,
})

app.event('app_mention', async ({ event, say }) => {
  console.log('app_mention received:', event.text)
  try {
    const userMessage = parseUserMessage(event.text)
    const reply = await invokeModel(userMessage)
    await say({
      text: reply,
      thread_ts: event.ts,
    })
  } catch (err) {
    console.error('Error handling app_mention:', err)
  }
})

;(async () => {
  const port = process.env.PORT ? Number(process.env.PORT) : 3000
  await app.start(port)
  console.log(`⚡️ Local Bolt server is running on http://localhost:${port}`)
})()
