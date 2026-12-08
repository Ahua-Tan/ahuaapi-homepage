import { setTimeout as wait } from 'node:timers/promises'
import { createBot } from './bot.js'
import { openQueue } from './queue.js'
import { webhookServer } from './webhook.js'

const config = process.env
for (const key of ['CW_URL', 'CW_ACCOUNT_ID', 'CW_INBOX_ID', 'CW_OWNER_ID', 'CW_AGENT_TOKEN', 'CW_BOT_TOKEN', 'CW_WEBHOOK_SECRET']) {
  if (!config[key]?.trim()) throw Error(`Missing ${key}`)
}
for (const key of ['CW_ACCOUNT_ID', 'CW_INBOX_ID', 'CW_OWNER_ID']) {
  if (!/^[1-9]\d*$/.test(config[key])) throw Error(`Invalid ${key}`)
}
const queue = openQueue(config.CHAT_DB || 'assistant.sqlite')
const handle = createBot(config)
webhookServer(config, queue).listen(Number(config.PORT || 3100), config.HOST || '127.0.0.1')
queue.prune()
setInterval(() => queue.prune(), 86400000).unref()
for (;;) {
  const job = queue.next()
  if (!job) { await wait(250); continue }
  try { await handle(job, queue); queue.finish(job.id) }
  catch (error) {
    console.error(`Support delivery ${job.id} will retry: ${error.message}`)
    queue.retry(job)
  }
}
