<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { startNetwork } from '../lib/network.js'

const canvas = ref(null)
let stop
onMounted(() => { stop = startNetwork(canvas.value) })
onUnmounted(() => stop?.())
</script>

<template>
<div class="bg-system" aria-hidden="true">
    <div class="bg-base"></div>
    <div class="bg-grid"></div>
    <canvas id="network-canvas" ref="canvas"></canvas>
    <div class="glow-orb glow-orb-1"></div>
    <div class="glow-orb glow-orb-2"></div>
    <div class="glow-orb glow-orb-3"></div>
    <div class="scan-line"></div>

    <!-- 浮动代码装饰 -->
    <div class="floating-code">const response = await api.chat()</div>
    <div class="floating-code">{"model": "gpt-4", "stream": true}</div>
    <div class="floating-code">Authorization: Bearer sk-***</div>
    <div class="floating-code">return res.json({ success: true })</div>
    <div class="floating-code">async function* streamChat() {}</div>
</div>
</template>
