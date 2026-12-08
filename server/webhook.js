import { createHmac, timingSafeEqual } from 'node:crypto'
import { createServer } from 'node:http'
import { readEvent } from './bot.js'

export function webhookServer(config, queue) {
  return createServer(async (req, res) => {
    const end = status => { res.writeHead(status); res.end() }
    if (req.method !== 'POST' || req.url !== '/webhooks/chatwoot') return end(404)
    try {
      const parts = []
      let size = 0
      for await (const chunk of req) {
        size += chunk.length
        if (size > 512 * 1024) return end(413)
        parts.push(chunk)
      }
      const raw = Buffer.concat(parts)
      const ts = req.headers['x-chatwoot-timestamp']
      const sig = req.headers['x-chatwoot-signature']
      if (!/^\d{10}$/.test(ts) || Math.abs(Date.now() / 1000 - Number(ts)) > 300 || !/^sha256=[\da-f]{64}$/.test(sig)) return end(401)
      const expected = createHmac('sha256', config.CW_WEBHOOK_SECRET).update(`${ts}.`).update(raw).digest()
      if (!timingSafeEqual(expected, Buffer.from(sig.slice(7), 'hex'))) return end(401)
      const job = readEvent(JSON.parse(raw.toString('utf8')), config)
      if (job) queue.add(job)
      end(200)
    } catch (error) { end(error instanceof SyntaxError ? 400 : 500) }
  })
}
