<script setup>
import { ref, onMounted } from 'vue'
import { getNewApiData } from '../lib/newApi.js'

const notice = ref('暂未获取站内公告。需要帮助时，可以通过售后邮箱或 QQ 群联系。')
onMounted(async () => {
  try {
    const data = await getNewApiData('/api/notice');
    if (typeof data !== 'string') return;
    const template = document.createElement('template');
    template.innerHTML = data.replace(/<br\b[^>]*>|<\/(?:p|div|h[1-6]|li|section)\s*>/gi, '\n$&');
    template.content.querySelectorAll('script, style').forEach(node => node.remove());
    const text = template.content.textContent.trim();
    notice.value = text || '本站暂无公告。'
  } catch { /* Keep the offline notice. */ }
})
</script>

<template>
<section class="site-notice" aria-labelledby="site-notice-heading">
    <h2 id="site-notice-heading">站内公告</h2>
    <p id="site-notice-text" aria-live="polite">{{ notice }}</p>
    <a href="#vip-support">查看售后联系方式</a>
</section>
</template>
