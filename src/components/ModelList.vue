<script setup>
import { ref, onMounted } from 'vue'
import { getNewApiData, numberFormat } from '../lib/newApi.js'

const models = ref([
  { name: 'GPT', theme: 'model-openai', icon: 'AI' },
  { name: 'OpenAI', theme: 'model-openai', icon: 'AI' },
  { name: 'Claude Sonnet', theme: 'model-claude', icon: 'C' },
  { name: 'Claude Opus', theme: 'model-claude', icon: 'C' },
  { name: 'Gemini', theme: 'model-gemini', icon: 'G' },
  { name: 'Llama', theme: 'model-llama', icon: 'L' },
  { name: 'Mistral', theme: 'model-mistral', icon: 'M' },
  { name: 'Qwen', theme: 'model-qwen', icon: 'Q' },
])
const description = ref('示例模型系列。可用模型及模型 ID 请以账号控制台为准。')

onMounted(async () => {
  try {
    const rows = await getNewApiData('/api/pricing');
    if (!Array.isArray(rows) || !rows.every(row =>
        typeof row?.model_name === 'string' && row.model_name.trim()
    )) return;

    const names = [...new Set(rows.map(row => row.model_name.trim()))];
    models.value = names.slice(0, 8).map(name => ({ name }));
    const count = numberFormat.format(names.length);
    if (!names.length) description.value = '本站目前没有公开展示的模型。';
    else if (names.length > 8) description.value = `展示 8 个公开模型（共 ${count} 个）。账号权限以控制台为准。`;
    else description.value = `本站公开模型 · ${count} 个。账号权限以控制台为准。`;
  } catch { /* Keep the labeled sample models. */ }
})
</script>

<template>
<section class="models">
    <div class="section-header">
        <span class="section-tag">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
            </svg>
            AI Models
        </span>
        <h2 class="section-title">模型系列</h2>
        <p id="model-source" class="section-desc" aria-live="polite">{{ description }}</p>
    </div>
    <div id="homepage-models" class="models-grid">
        <div v-for="model in models" :key="model.name" class="model-badge" :class="model.theme">
            <div v-if="model.icon" class="model-badge-icon">{{ model.icon }}</div>
            <span class="model-badge-name">{{ model.name }}</span>
        </div>
    </div>
</section>
</template>
