<script setup>
import { ref, computed, onMounted } from 'vue'
import { getNewApiData, getDashboardAuth, formatQuota, numberFormat } from '../lib/newApi.js'

const requests = ref(null)
const quota = ref(null)
const stats = computed(() => [
  { id: 'homepage-requests', label: '今日调用', value: requests.value, source: '账号统计 · 北京时间' },
  { id: 'homepage-quota', label: '剩余额度', value: quota.value, source: '账号数据' },
])

async function loadQuota(authHeaders, statusPromise) {
    const profile = await getNewApiData('/api/user/self', { authHeaders });
    if (!Number.isSafeInteger(profile?.quota)) return;
    const status = await statusPromise;
    quota.value = formatQuota(profile.quota, status);
}

async function loadTodayRequests(authHeaders, statusPromise) {
    const status = await statusPromise;
    if (status?.enable_data_export === false) return;
    const end = Math.floor(Date.now() / 1000);
    const chinaOffset = 8 * 3600;
    const start = Math.floor((end + chinaOffset) / 86400) * 86400 - chinaOffset;
    const rows = await getNewApiData(`/api/data/self?start_timestamp=${start}&end_timestamp=${end}`, { authHeaders });
    if (!Array.isArray(rows) || !rows.every(row => Number.isSafeInteger(row?.count) && row.count >= 0)) return;
    const count = rows.reduce((total, row) => total + row.count, 0);
    if (!Number.isSafeInteger(count)) return;
    requests.value = numberFormat.format(count) + ' 次';
}

async function loadAccountStats() {
    const authHeaders = await getDashboardAuth();
    if (!authHeaders) return;
    const status = getNewApiData('/api/status').catch(() => null);
    await Promise.allSettled([
        loadQuota(authHeaders, status),
        loadTodayRequests(authHeaders, status),
    ]);
}

onMounted(() => loadAccountStats().catch(() => { /* Console links remain available. */ }))
</script>

<template>
  <div class="usage-stats">
    <div v-for="stat in stats" :key="stat.id" :id="stat.id" class="usage-stat" :data-source="stat.value == null ? 'unavailable' : 'live'">
      <div class="usage-stat-label">{{ stat.label }}</div>
      <div class="usage-stat-value">{{ stat.value ?? '—' }}</div>
      <small class="usage-stat-source">
        <a v-if="stat.value == null" class="console-link" href="https://api.ahua.live/console" target="_top">到控制台查看</a>
        <template v-else>{{ stat.source }}</template>
      </small>
    </div>
  </div>
</template>
