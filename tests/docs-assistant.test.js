import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createAssistant } from '../worker/assistant.js'

const origin = 'https://ahua-tan.github.io'
const docs = [{
  title: '快速开始 · Base URL',
  url: 'https://api.ahua.live/ahuaapi-doc/guide/quick-start.html',
  text: 'OpenAI 兼容 Base URL 为 https://api.ahua.live/v1。',
}]
const limiter = { limit: async () => ({ success: true }) }
const config = { ALLOWED_ORIGINS: origin, AHUA_MODEL: 'test-model', AHUA_API_KEY: 'server-only-key', VISITOR_LIMIT: limiter, SITE_LIMIT: limiter }

function question(value, from = origin) {
  return new Request('https://worker.example/ask', {
    method: 'POST', headers: { Origin: from, 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: value }),
  })
}

test('answers using retrieved documentation and returns only known source links', async () => {
  const handle = createAssistant(docs, async (url, options) => {
    assert.equal(url, 'https://api.ahua.live/v1/chat/completions')
    assert.equal(options.headers.Authorization, 'Bearer server-only-key')
    const payload = JSON.parse(options.body)
    assert.equal(payload.model, 'test-model')
    assert.equal(JSON.parse(payload.messages.at(-1).content).references[0].text, docs[0].text)
    return Response.json({ choices: [{ message: { content: '{"answer":"填入 https://api.ahua.live/v1。","sources":[1,99]}' } }] })
  })
  const response = await handle(question('Base URL 怎么填？'), config)
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin)
  const result = await response.json()
  assert.equal(result.answer, '填入 https://api.ahua.live/v1。')
  assert.deepEqual(result.sources, [{ title: docs[0].title, url: docs[0].url }])
  assert.ok(!JSON.stringify(result).includes(config.AHUA_API_KEY))
})

test('requests without matching documents, allowed origin, or quota avoid a model call', async () => {
  let calls = 0
  const handle = createAssistant(docs, async () => { calls++; throw new Error('Unexpected model call') })
  const response = await handle(question('今天天气怎么样？'), config)
  assert.match((await response.json()).answer, /没有找到足够的信息/)
  assert.equal((await handle(question('Base URL?', 'https://other.example'), config)).status, 403)
  const limited = { ...config, VISITOR_LIMIT: { limit: async () => ({ success: false }) } }
  assert.equal((await handle(question('Base URL?'), limited)).status, 429)
  assert.equal(calls, 0)
})
