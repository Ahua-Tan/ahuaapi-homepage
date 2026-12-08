import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { createBot, readEvent } from '../server/bot.js'
import { openQueue } from '../server/queue.js'
import { webhookServer } from '../server/webhook.js'
import { createGuestChat } from '../src/lib/guestChat.js'

const config = { CW_ACCOUNT_ID: '1', CW_INBOX_ID: '2', CW_OWNER_ID: '3', CW_AGENT_TOKEN: 'agent', CW_BOT_TOKEN: 'bot', CW_URL: 'https://desk.invalid', CW_WEBHOOK_SECRET: 'test-only', AHUA_API_KEY: 'test', AHUA_MODEL: 'test-model' }
const event = { event: 'message_created', id: 19, message_type: 'incoming', content: '怎么接入？', conversation: { id: 10 }, inbox: { id: 2 }, account: { id: 1 } }
const job = readEvent(event, config)

function service(t, { model, assign } = {}) {
  const queue = openQueue(':memory:')
  t.after(() => queue.close())
  const state = { inbox_id: 2, status: 'pending' }
  const messages = []
  let calls = 0
  const handle = createBot(config, async (url, options) => {
    const body = options.body && JSON.parse(options.body)
    if (url.includes('/v1/chat/completions')) {
      calls++
      return model ? model(queue, state) : Response.json({ choices: [{ message: { content: '接入步骤' } }] })
    }
    assert.ok(url.startsWith('https://desk.invalid/api/v1/accounts/1/conversations/10'))
    if (url.endsWith('/messages')) {
      if (!body) return Response.json({ payload: messages })
      assert.equal(options.headers.api_access_token, 'bot')
      messages.push({ ...body, message_type: 1 }); return Response.json({ id: 30 })
    }
    if (url.endsWith('/assignments')) {
      assert.equal(state.status, 'open'); assert.equal(body.assignee_id, 3)
      return assign ? assign() : Response.json({ id: 3 })
    }
    if (url.endsWith('/toggle_status')) state.status = body.status
    return Response.json(state)
  })
  return { queue, state, messages, handle: j => handle(j, queue), calls: () => calls }
}

test('AI answers once; ordinary messages after human takeover do not call the model', async t => {
  const s = service(t); await s.handle(job); await s.handle(job)
  assert.equal(s.messages.length, 1); assert.equal(s.messages[0].content, '接入步骤')
  s.state.status = 'open'; await s.handle({ ...job, id: 20 }); assert.equal(s.calls(), 1)
})
test('explicit transfer bypasses the model and confirms routing', async t => {
  const s = service(t); await s.handle(readEvent({ ...event, content: '找 Ahua 本人' }, config))
  assert.equal(s.calls(), 0); assert.equal(s.state.status, 'open'); assert.match(s.messages[0].content, /交给 Ahua/)
})
test('after a model failure a failed assignment is retried without a false confirmation', async t => {
  let first = true
  const s = service(t, { model: () => new Response(null, { status: 429 }), assign: () => {
    if (first) { first = false; return Response.json(null) }
    return Response.json({ id: 3 })
  } })
  s.queue.add(job); await assert.rejects(s.handle(s.queue.next()), /unconfirmed/)
  assert.equal(s.messages.length, 0); await s.handle(s.queue.next()); assert.equal(s.messages.length, 1); assert.equal(s.calls(), 1)
})
test('a transfer requested while inference is running suppresses the AI answer', async t => {
  const s = service(t, { model: q => { q.add({ ...job, id: 20, human: true }); return Response.json({ choices: [{ message: { content: 'late' } }] }) } })
  await s.handle(job); assert.equal(s.messages.length, 0); await s.handle(s.queue.next()); assert.match(s.messages[0].content, /Ahua 本人/)
})
test('signed webhook accepts only guest messages from the configured inbox and deduplicates delivery', async t => {
  const queue = openQueue(':memory:'); const server = webhookServer(config, queue)
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(async () => { await new Promise(resolve => server.close(resolve)); queue.close() })
  async function post(data, secret = config.CW_WEBHOOK_SECRET, time = Math.floor(Date.now()/1000)) {
    const text = JSON.stringify(data); const signature = createHmac('sha256', secret).update(`${time}.${text}`).digest('hex')
    return (await fetch(`http://127.0.0.1:${server.address().port}/webhooks/chatwoot`, {method:'POST', headers:{'x-chatwoot-timestamp':String(time),'x-chatwoot-signature':`sha256=${signature}`}, body:text})).status
  }
  assert.equal(await post(event,'wrong'),401); assert.equal(await post(event,undefined,1234567890),401)
  for (const ignored of [{private:true},{inbox:{id:3}},{message_type:'outgoing'}]) assert.equal(await post({...event,...ignored}),200)
  assert.equal(queue.next(),undefined); assert.equal(await post(event),200);assert.equal(await post(event),200);queue.finish(queue.next().id);assert.equal(queue.next(),undefined)
})
test('queued transfers survive restart', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ahua-test-'));const file=join(dir,'q.sqlite')
  try { let q=openQueue(file);q.add(job);q.markHandoff(job.id);q.close();q=openQueue(file);assert.equal(q.next().handoff,1);q.close() } finally { rmSync(dir,{recursive:true}) }
})
test('visitor sees the owner reply in the original conversation after reopening', async t => {
  const kv = new Map(); const storage={getItem:k=>kv.get(k),setItem:(k,v)=>kv.set(k,v)}
  let conversations=0;const rows=[]
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.endsWith('/contacts')) return Response.json({source_id:'anon'})
    if(url.endsWith('/conversations')) { conversations++;return Response.json({id:10}) }
    assert.ok(url.endsWith('/contacts/anon/conversations/10/messages'))
    if(init.method==='POST') {const row={id:rows.length+1,message_type:0,content:JSON.parse(init.body).content};rows.push(row);return Response.json(row)}
    return Response.json(rows)
  })
  await createGuestChat(config.CW_URL,'public-id',storage).send('找 Ahua 本人')
  rows.push({id:2,message_type:1,content:'我在，请讲。',sender:{name:'Ahua 本人'}},{id:3,private:true,message_type:1,content:'内部备注'})
  const resumed=createGuestChat(config.CW_URL,'public-id',storage);await resumed.refresh();assert.equal(resumed.messages.value[1].sender.name,'Ahua 本人');assert.equal(resumed.messages.value.length,2);assert.equal(conversations,1)
})
