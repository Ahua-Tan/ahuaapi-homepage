<script setup>
import AccountUsage from './AccountUsage.vue'
</script>

<template>
<section id="quick-start" class="quick-start">
    <div class="section-header">
        <span class="section-tag">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
            </svg>
            Quick Start
        </span>
        <h2 class="section-title">三步快速上手</h2>
        <p class="section-desc">使用已开通的 VIP 账号发起第一次 API 请求。</p>
    </div>
    <div class="steps-container">
        <div class="steps">
            <div class="step">
                <div class="step-number">1</div>
                <div class="step-content">
                    <h3>登录 VIP 账号</h3>
                    <p>登录控制台，查看账号可用的模型和用量。</p>
                </div>
            </div>
            <div class="step">
                <div class="step-number">2</div>
                <div class="step-content">
                    <h3>创建 API Key</h3>
                    <p>在控制台生成 API Key，配置调用权限和额度限制</p>
                </div>
            </div>
            <div class="step">
                <div class="step-number">3</div>
                <div class="step-content">
                    <h3>开始调用</h3>
                    <p>使用 OpenAI 兼容格式发起请求，Base URL 为 <code>https://api.ahua.live/v1</code>。</p>
                </div>
            </div>
        </div>
        <div class="steps-visual">
            <div class="visual-card">
                <div class="visual-card-header">
                    <div class="visual-card-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z" />
                        </svg>
                    </div>
                    <div class="visual-card-info">
                        <h4>API Key 示例</h4>
                        <p>控制台界面示意</p>
                    </div>
                </div>
                <div class="api-key-display">
                    <div>
                        <div class="api-key-label">API Key</div>
                        <div class="api-key-value">sk-proj-xxxx...xxxx</div>
                    </div>
                </div>
                <AccountUsage />
            </div>
        </div>
    </div>
</section>
</template>
