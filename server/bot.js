const handoffWords = /转人工|找\s*(?:Ahua\s*)?本人|人工客服|真人|充值未到账|扣费争议|退款/i
export const wantsHuman = text => handoffWords.test(text)
const prompt = `你是 Ahua API 的 AI 接入助手。简洁地用中文回答。本站的 Base URL 是 https://api.ahua.live/v1，使用 OpenAI 兼容格式。模型 ID 和额度以登录后的控制台为准。401 时提醒用户在本机检查密钥配置。不要索取密钥，不编造价格、订单、额度或在线状态。涉及账号或账单建议点击“找 Ahua 本人”。`

export function readEvent(body, config) {
  const id = body?.conversation?.id
  if (body?.event !== 'message_created' || body.message_type !== 'incoming' || body.private ||
      String(body.account?.id) !== config.CW_ACCOUNT_ID || String(body.inbox?.id) !== config.CW_INBOX_ID ||
      !Number.isSafeInteger(id) || !Number.isSafeInteger(body.id) || typeof body.content !== 'string') return null
  const text = body.content.trim().slice(0, 2000)
  return text ? { id: body.id, conversation: id, text, human: wantsHuman(text) } : null
}

export function createBot(config, send = fetch) {
  const root = `${config.CW_URL.replace(/\/$/, '')}/api/v1/accounts/${config.CW_ACCOUNT_ID}/conversations/`
  async function cw(id, path = '', data, token = config.CW_AGENT_TOKEN) {
    const response = await send(`${root}${id}${path}`, {
      method: data ? 'POST' : 'GET', headers: { api_access_token: token, 'Content-Type': 'application/json' },
      body: data && JSON.stringify(data), signal: AbortSignal.timeout(5000), redirect: 'error',
    })
    if (!response.ok) throw Error(`Chatwoot ${path || 'conversation'} ${response.status}`)
    return response.json()
  }
  const reply = (job, content) => cw(job.conversation, '/messages', {
    content, message_type: 'outgoing', private: false, content_attributes: { in_reply_to: job.id },
  }, config.CW_BOT_TOKEN)

  async function modelReply(job, history) {
    if (!config.AHUA_MODEL || !config.AHUA_API_KEY) throw Error('Model unconfigured')
    const messages = history.filter(m => m.id < job.id && !m.private && [0, 1].includes(m.message_type) && typeof m.content === 'string').slice(-6)
      .map(m => ({ role: m.message_type === 0 ? 'user' : 'assistant', content: m.content.slice(0, 2000) }))
    const res = await send('https://api.ahua.live/v1/chat/completions', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(12000),
      headers: { Authorization: `Bearer ${config.AHUA_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: config.AHUA_MODEL, max_tokens: 350, messages: [{ role: 'system', content: prompt }, ...messages, { role: 'user', content: job.text }] }),
    })
    if (!res.ok) throw Error('Model unavailable')
    const content = (await res.json()).choices?.[0]?.message?.content?.trim()
    if (!content) throw Error('Empty reply')
    return content
  }

  return async function handle(job, queue) {
    const id = job.conversation
    const state = await cw(id)
    if (String(state.inbox_id) !== config.CW_INBOX_ID) return
    if (!job.handoff && !job.human && state.status !== 'pending') return
    const history = (await cw(id, '/messages')).payload
    if (history.some(m => m.message_type === 1 && m.content_attributes?.in_reply_to === job.id)) return
    if (state.status === 'resolved') return
    if (!job.handoff && !job.human) {
      if (queue.hasHuman(id)) return
      let answer
      try { answer = await modelReply(job, history) } catch { /* forward the conversation */ }
      if (queue.hasHuman(id) || (await cw(id)).status !== 'pending') return
      if (answer) { await reply(job, answer); return }
    }
    // Persist intent before the first remote mutation so assignment is retried after a partial failure.
    queue.markHandoff(job.id)
    if (state.status !== 'open') await cw(id, '/toggle_status', { status: 'open' })
    const owner = await cw(id, '/assignments', { assignee_id: Number(config.CW_OWNER_ID) })
    if (String(owner?.id) !== config.CW_OWNER_ID) throw Error('Owner assignment unconfirmed')
    await reply(job, '已将这段对话交给 Ahua 本人。你可以继续留言，Ahua 会在这里回复。')
  }
}
