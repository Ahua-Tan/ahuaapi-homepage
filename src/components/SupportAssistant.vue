<script setup>
import { ref, watch, nextTick, onUnmounted } from 'vue'
import { createGuestChat } from '../lib/guestChat.js'

const origin = import.meta.env.VITE_CHATWOOT_URL
const inbox = import.meta.env.VITE_CHATWOOT_INBOX_IDENTIFIER
let storage
try { storage = window.localStorage } catch { /* embedded browser */ }
const chat = origin && inbox ? createGuestChat(origin, inbox, storage) : null
const open = ref(false)
const draft = ref('')
const busy = ref(false)
const error = ref('')
const log = ref(null)
const launcher = ref(null)
const closeButton = ref(null)
const messages = chat?.messages ?? ref([])
let timer
let generation = 0
const humanRequest = '找 Ahua 本人'
const isGuest = row => [0, 'incoming'].includes(row.message_type)
function author(row) {
  if (isGuest(row)) return '你'
  return row.sender?.name || 'Ahua 客服'
}
async function poll(version) {
  try { await chat.refresh() } catch { if (version === generation) error.value = '暂时无法刷新消息，请稍后查看或联系 VIP 售后。' }
  if (version === generation) timer = setTimeout(() => poll(version), 3000)
}
watch(open, async visible => {
  const version = ++generation
  clearTimeout(timer)
  await nextTick()
  if (visible) { closeButton.value?.focus(); if (chat) void poll(version) }
  else launcher.value?.focus()
})
onUnmounted(() => { generation++; clearTimeout(timer) })
watch(() => messages.value.at(-1)?.id, async () => {
  await nextTick()
  if (log.value) log.value.scrollTop = log.value.scrollHeight
})
async function send(text) {
  const content = text.trim()
  if (!chat || !content || busy.value) return
  busy.value = true
  error.value = ''
  try {
    await chat.send(content)
    if (draft.value.trim() === content) draft.value = ''
  } catch { error.value = '发送结果未确认。请查看对话后重试，或联系 VIP 售后。' }
  finally { busy.value = false }
}
</script>

<template>
  <aside class="assistant" @keydown.esc="open = false">
    <section v-if="open" id="assistant-panel" class="assistant-panel" role="dialog" aria-labelledby="assistant-title">
      <header><strong id="assistant-title">问 Ahua</strong><button ref="closeButton" aria-label="关闭对话" @click="open = false">关闭</button></header>
      <template v-if="chat">
        <div ref="log" class="assistant-log" role="log" aria-label="聊天记录">
          <p v-if="!messages.length">可以问 AI 助手如何接入 API，也可以直接找 Ahua 本人。请勿发送密钥或密码。</p>
          <article v-for="row in messages" :key="row.id" :class="{ guest: isGuest(row) }"><small>{{ author(row) }}</small><p>{{ row.content }}</p></article>
        </div>
        <button class="handoff" :disabled="busy" @click="send(humanRequest)">{{ humanRequest }}</button>
        <form @submit.prevent="send(draft)"><label for="assistant-message">你的消息</label><textarea id="assistant-message" v-model="draft" maxlength="2000" rows="2" placeholder="例如：Base URL 怎么填？"></textarea><button :disabled="busy || !draft.trim()">{{ busy ? '发送中…' : '发送' }}</button></form>
      </template>
      <p v-else>在线接待尚未开通。你可以通过 QQ 售后频道联系 Ahua。</p>
      <p v-if="error" role="status">{{ error }}</p>
      <a href="#vip-support" @click="open = false">前往 VIP 售后频道</a>
    </section>
    <button ref="launcher" class="assistant-launch" :aria-expanded="open" aria-controls="assistant-panel" @click="open = !open">问 Ahua</button>
  </aside>
</template>

<style scoped>
.assistant { position:fixed; z-index:50; right:max(1rem, env(safe-area-inset-right)); bottom:max(1rem, env(safe-area-inset-bottom)); display:grid; justify-items:end; gap:.6rem; color:#f1f5ff; }
.assistant-panel { display:grid; gap:.8rem; padding:1rem; background:#10192b; border:1px solid #3a4b69; border-radius:16px; width:min(23rem, calc(100vw - 2rem)); max-height:calc(100dvh - 6rem); overflow:auto; box-shadow:0 12px 35px #0007; }
header, form { display:flex; align-items:center; gap:.6rem; }
header { justify-content:space-between; }
form { flex-wrap:wrap; } label { width:100%; }
button, textarea { font:inherit; color:inherit; border-radius:8px; padding:.45rem .7rem; border:1px solid #455777; background:#182844; }
button { cursor:pointer; } button:disabled { opacity:.6; cursor:default; } .assistant-launch { background:#234fa6; padding:.65rem 1.2rem; border-radius:2rem; }
.assistant-log { max-height:38dvh; overflow:auto; } article { margin:.6rem 0; } article p { background:#1d2a43; padding:.6rem; border-radius:8px; white-space:pre-wrap; overflow-wrap:anywhere; } .guest p { background:#233e69; } small { color:#bbcae3; }
textarea { flex:1; min-width:0; resize:vertical; } .handoff { justify-self:start; } a { color:#9bc7ff; }
</style>
