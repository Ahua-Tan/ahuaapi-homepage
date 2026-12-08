<script setup>
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import { createGuestChat } from '../lib/guestChat.js'

const docsUrl = 'https://api.ahua.live/ahuaapi-doc/'
const endpoint = import.meta.env.VITE_ASSISTANT_URL?.replace(/\/$/, '')
const chatwootUrl = import.meta.env.VITE_CHATWOOT_URL
const inbox = import.meta.env.VITE_CHATWOOT_INBOX_IDENTIFIER
let storage
try { storage = window.localStorage } catch { /* embedded browser */ }
const human = chatwootUrl && inbox ? createGuestChat(chatwootUrl, inbox, storage) : null

const suggestions = ['Base URL 和 API Key 怎么填？', 'Cherry Studio 怎么接入？', '遇到 401 怎么处理？']
const open = ref(false)
const mode = ref('ai')
const aiMessages = ref([])
const aiDraft = ref('')
const humanDraft = ref('')
const aiBusy = ref(false)
const humanBusy = ref(false)
const aiError = ref('')
const humanError = ref('')
const retryQuestion = ref('')
const log = ref(null)
const launcher = ref(null)
const composer = ref(null)
const dismiss = ref(null)
const isAI = computed(() => mode.value === 'ai')
const humanMessages = human?.messages ?? ref([])
const busy = computed(() => isAI.value ? aiBusy.value : humanBusy.value)
const draft = computed({
  get: () => isAI.value ? aiDraft.value : humanDraft.value,
  set: value => { if (isAI.value) aiDraft.value = value; else humanDraft.value = value },
})
const canSend = computed(() => Boolean(isAI.value ? endpoint : human))
let timer
let generation = 0
let requestController

const isVisitor = row => [0, 'incoming'].includes(row.message_type)

async function poll(version) {
  try {
    await human.refresh()
    if (version === generation && humanError.value === '暂时无法刷新消息。') humanError.value = ''
  } catch {
    if (version === generation && !humanError.value) humanError.value = '暂时无法刷新消息。'
  }
  if (version === generation) timer = setTimeout(() => poll(version), 3000)
}

watch([open, mode], async ([visible, nextMode]) => {
  const version = ++generation
  clearTimeout(timer)
  await nextTick()
  if (version !== generation) return
  if (!visible) { launcher.value?.focus(); return }
  if (nextMode === 'human' && human) void poll(version)
  if (nextMode === 'ai' && endpoint || nextMode === 'human' && human) composer.value?.focus()
  else dismiss.value?.focus()
})

watch([mode, open, () => aiMessages.value.length, () => humanMessages.value.at(-1)?.id], async () => {
  await nextTick()
  if (log.value) log.value.scrollTop = log.value.scrollHeight
})

onUnmounted(() => {
  generation++
  clearTimeout(timer)
  requestController?.abort()
})

async function ask(question, retry = false) {
  question = question.trim()
  if (!endpoint || !question || aiBusy.value) return
  aiBusy.value = true
  aiError.value = ''
  retryQuestion.value = ''
  const history = aiMessages.value.slice(0, retry ? -1 : undefined).slice(-4).map(({ role, content }) => ({ role, content: content.slice(0, 1200) }))
  if (!retry) aiMessages.value.push({ role: 'user', content: question })
  if (aiDraft.value.trim() === question) aiDraft.value = ''
  requestController = new AbortController()
  const timeout = setTimeout(() => requestController.abort(), 27000)
  try {
    const response = await fetch(`${endpoint}/ask`, {
      method: 'POST',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, history }),
      signal: requestController.signal,
    })
    if (response.status === 429) {
      aiError.value = '提问较频繁，请稍等片刻再试。'
      retryQuestion.value = question
      return
    }
    if (!response.ok) throw new Error('Assistant unavailable')
    const result = await response.json()
    if (!result.answer || !Array.isArray(result.sources)) throw new Error('Invalid response')
    const sources = result.sources.filter(source => typeof source.title === 'string' && typeof source.url === 'string' && source.url.startsWith(docsUrl))
    aiMessages.value.push({ role: 'assistant', content: result.answer, sources })
  } catch {
    aiError.value = 'AI 暂时无法回答。你可以重试、查看文档或转人工。'
    retryQuestion.value = question
  } finally {
    clearTimeout(timeout)
    requestController = undefined
    aiBusy.value = false
  }
}

async function sendHuman() {
  const message = humanDraft.value.trim()
  if (!human || !message || humanBusy.value) return
  humanBusy.value = true
  humanError.value = ''
  try {
    await human.send(message)
    if (humanDraft.value.trim() === message) humanDraft.value = ''
  } catch {
    humanError.value = '发送结果未确认。请查看对话后重试，或联系 VIP 售后。'
  } finally {
    humanBusy.value = false
  }
}

function submit() {
  if (isAI.value) void ask(aiDraft.value)
  else void sendHuman()
}

function handleEnter(event) {
  if (event.isComposing || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return
  event.preventDefault()
  submit()
}
</script>

<template>
  <aside class="assistant" @keydown.esc="open = false">
    <section v-if="open" id="assistant-panel" class="assistant-panel" role="dialog" aria-labelledby="assistant-title">
      <header class="assistant-header">
        <span class="avatar" aria-hidden="true">{{ isAI ? 'AI' : 'A' }}</span>
        <div class="assistant-heading">
          <strong id="assistant-title">{{ isAI ? 'Ahua AI 助手' : 'Ahua 人工客服' }}</strong>
          <a v-if="isAI" :href="docsUrl" target="_blank" rel="noopener noreferrer">查看接入文档 ↗</a>
          <small v-else>客服回复会显示在这里</small>
        </div>
        <button ref="dismiss" type="button" class="icon-button" aria-label="关闭对话" @click="open = false">×</button>
      </header>
      <div ref="log" class="assistant-log" role="log" :aria-label="isAI ? 'AI 对话' : '人工对话'">
        <template v-if="isAI">
          <div v-if="!aiMessages.length" class="assistant-welcome">
            <p v-if="endpoint">需要配置 API、接入客户端，或排查报错？</p>
            <p v-else>AI 助手暂未启用。你可以查看接入文档或转人工。</p>
            <div v-if="endpoint" class="suggestions">
              <button v-for="question in suggestions" :key="question" type="button" @click="ask(question)">{{ question }}</button>
            </div>
          </div>
          <article v-for="(message, index) in aiMessages" :key="index" class="message" :class="{ guest: message.role === 'user' }">
            <small>{{ message.role === 'user' ? '你' : 'Ahua AI' }}</small>
            <p>{{ message.content }}</p>
            <ul v-if="message.sources?.length" class="sources" aria-label="文档来源">
              <li v-for="source in message.sources" :key="source.url"><a :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.title }} ↗</a></li>
            </ul>
          </article>
          <p v-if="aiBusy" class="feedback">正在查阅文档…</p>
          <div v-if="aiError" class="feedback" role="status">{{ aiError }} <button v-if="retryQuestion" type="button" class="text-button" @click="ask(retryQuestion, true)">重试</button></div>
        </template>
        <template v-else>
          <p v-if="!humanMessages.length" class="assistant-welcome">{{ human ? '发一条消息给 Ahua 客服。请勿发送密钥、密码或验证码。' : '当前可通过 VIP 售后频道联系 Ahua。' }}</p>
          <article v-for="message in humanMessages" :key="message.id" class="message" :class="{ guest: isVisitor(message) }">
            <small>{{ isVisitor(message) ? '你' : (message.sender?.name || 'Ahua 客服') }}</small>
            <p>{{ message.content }}</p>
          </article>
          <p v-if="humanError" class="feedback" role="status">{{ humanError }}</p>
        </template>
      </div>
      <footer class="assistant-footer">
        <form v-if="canSend" class="composer" @submit.prevent="submit">
          <textarea ref="composer" v-model="draft" :aria-label="isAI ? '向 AI 提问' : '给人工客服留言'" :maxlength="isAI ? 1000 : 2000" rows="2" :placeholder="isAI ? '输入你的接入问题…' : '输入要发给客服的消息…'" @keydown.enter="handleEnter"></textarea>
          <button type="submit" class="send" :disabled="busy || !draft.trim()">{{ busy ? '处理中' : '发送' }}</button>
        </form>
        <div class="assistant-actions">
          <span v-if="isAI && endpoint">请勿发送密钥或密码</span>
          <a v-if="!isAI" href="#vip-support" @click="open = false">VIP 售后频道</a>
          <button type="button" class="text-button mode-button" @click="mode = isAI ? 'human' : 'ai'">{{ isAI ? '转人工' : '返回 AI 助手' }}</button>
        </div>
      </footer>
    </section>
    <button ref="launcher" type="button" class="assistant-launch" :aria-expanded="open" :aria-controls="open ? 'assistant-panel' : undefined" @click="open = !open">{{ open ? '收起对话' : '问 AI 助手' }}</button>
  </aside>
</template>

<style scoped>
.assistant { position: fixed; z-index: 50; right: max(1rem, env(safe-area-inset-right)); bottom: max(1rem, env(safe-area-inset-bottom)); display: grid; justify-items: end; gap: .75rem; color: #e8effe; font-size: .9rem; }
.assistant-panel { display: flex; flex-direction: column; width: min(26rem, calc(100vw - 2rem)); height: min(35rem, calc(100dvh - 5.25rem)); min-height: 0; background: #101a2b; border: 1px solid #344665; border-radius: 1.25rem; overflow: hidden; box-shadow: 0 16px 48px #0009; }
.assistant-header { display: flex; align-items: center; gap: .7rem; padding: .9rem 1rem; border-bottom: 1px solid #28374f; }
.avatar { display: grid; place-items: center; width: 2.4rem; height: 2.4rem; border-radius: .75rem; background: linear-gradient(145deg, #4057cb, #2878bb); font-weight: 700; }
.assistant-heading { display: grid; gap: .14rem; flex: 1; text-align: left; }
.assistant-heading strong { font-size: 1rem; }
.assistant-heading a, .assistant-heading small { font-size: .75rem; }
button, textarea { font: inherit; color: inherit; }
button { cursor: pointer; }
button:disabled { opacity: .55; cursor: default; }
button:focus-visible, a:focus-visible, textarea:focus-visible { outline: 2px solid #9ec1ff; outline-offset: 2px; }
.icon-button { background: transparent; border: 0; width: 2rem; height: 2rem; border-radius: .5rem; font-size: 1.5rem; line-height: 1; }
.icon-button:hover { background: #24334d; }
.assistant-log { flex: 1; min-height: 0; overscroll-behavior: contain; overflow: auto; padding: 1rem; text-align: left; }
.assistant-welcome { line-height: 1.55; }
.suggestions { display: flex; flex-direction: column; align-items: flex-start; gap: .55rem; margin-top: .75rem; }
.suggestions button { padding: .55rem .7rem; color: #d7e6fc; background: #192945; border: 1px solid #344a6c; border-radius: .65rem; text-align: left; }
.suggestions button:hover { background: #253958; }
.message { margin: 0 0 .8rem; max-width: 94%; }
.message.guest { width: fit-content; margin-left: auto; }
.message.guest small { display: block; text-align: right; }
.message p { background: #1d2a40; padding: .65rem .8rem; border-radius: .8rem; line-height: 1.58; white-space: pre-wrap; overflow-wrap: anywhere; }
.message.guest p { background: #243d69; }
small, .assistant-actions span, .feedback { color: #b5c5df; }
.sources { padding: .25rem 0 0 1.2rem; font-size: .78rem; }
.assistant-footer { border-top: 1px solid #28374f; padding: .8rem 1rem; }
.composer { display: flex; gap: .55rem; align-items: flex-end; }
textarea { flex: 1; min-width: 0; resize: none; line-height: 1.35; padding: .6rem; background: #18253b; border: 1px solid #3b5072; border-radius: .7rem; }
.send, .assistant-launch { border: 1px solid #6694f6; background: #234fa6; color: #fff; font-weight: 600; }
.send { border-radius: .65rem; padding: .65rem .85rem; }
.assistant-launch { border-radius: 2rem; padding: .7rem 1.15rem; box-shadow: 0 6px 22px #0005; }
.assistant-actions { display: flex; align-items: center; gap: .5rem; margin-top: .5rem; font-size: .78rem; }
.assistant-actions:first-child { margin-top: 0; }
.text-button { border: 0; background: transparent; padding: .35rem .15rem; color: #9bc7ff; }
.mode-button { margin-left: auto; min-height: 2rem; }
a { color: #9bc7ff; text-decoration: underline; text-underline-offset: .15em; }
</style>
