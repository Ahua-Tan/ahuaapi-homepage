import { ref } from 'vue'

// Chatwoot's public API inbox uses the contact source_id to resume a guest chat.
export function createGuestChat(origin, inbox, storage) {
  const base = `${origin.replace(/\/$/, '')}/public/api/v1/inboxes/${encodeURIComponent(inbox)}/contacts`
  const key = `ahua-chat:${base}`
  let session = {}
  try { session = JSON.parse(storage?.getItem(key) || '{}') || {} } catch { /* storage may be blocked in an iframe */ }
  const messages = ref([])
  function save() {
    try { storage?.setItem(key, JSON.stringify(session)) } catch { /* keep the session in this tab */ }
  }
  async function request(url, data) {
    const res = await fetch(url, {
      method: data ? 'POST' : 'GET', credentials: 'omit', cache: 'no-store',
      headers: data ? { 'Content-Type': 'application/json' } : {},
      body: data && JSON.stringify(data), signal: AbortSignal.timeout(10000),
    })
    if (!res.ok) {
      if (res.status === 404) { session = {}; messages.value = []; save() }
      throw Error(`Chatwoot ${res.status}`)
    }
    return res.json()
  }
  const conversations = () => `${base}/${encodeURIComponent(session.source)}/conversations`
  const thread = () => `${conversations()}/${session.id}/messages`
  function merge(rows) {
    const byId = new Map(messages.value.map(item => [item.id, item]))
    for (const row of rows) {
      if ([0, 1, 'incoming', 'outgoing'].includes(row.message_type) && !row.private && row.content) byId.set(row.id, row)
    }
    messages.value = [...byId.values()].sort((a, b) => a.id - b.id)
  }
  async function send(content) {
    if (!session.source) {
      session.source = (await request(base, {})).source_id
      if (!session.source) throw Error('Missing guest identifier')
      save()
    }
    if (!session.id) {
      session.id = (await request(conversations(), {})).id
      if (!Number.isSafeInteger(session.id)) throw Error('Missing conversation')
      save()
    }
    merge([await request(thread(), { content })])
  }
  async function refresh() {
    if (session.id) merge(await request(thread()))
  }
  return { messages, send, refresh }
}
