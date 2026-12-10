<script setup>
import { useCopy } from '../composables/useCopy.js'

const { content, status, copy } = useCopy('命令')
</script>

<template>
<section class="hero">
          <a class="hero-register" href="https://api.ahua.live/register" target="_top">
              注册即送 <strong>5 元</strong>体验额度 <span aria-hidden="true">→</span>
          </a>
          <h1>
              <span class="text-line">Ahua API</span>
              <span class="text-line"><span class="gradient-text">统一中转站</span></span>
          </h1>
          <p class="hero-subtitle">
              <strong>纯血自建号池，定价接近成本。</strong><br>
              把主流模型接入你的应用和工作流，按实际用量计费。
          </p>
          <dl class="hero-rates" aria-label="自建号池计费倍率">
              <div>
                  <dt>常规倍率</dt>
                  <dd>0.4×</dd>
              </div>
              <div>
                  <dt>订阅倍率</dt>
                  <dd>0.3×</dd>
              </div>
          </dl>
          <p class="hero-rate-note">
              同一模型、同一计费口径下，订阅档用同样预算比常规档多用约三分之一的 Token。
          </p>
          <p class="hero-rate-note">
              如果你只看最低倍率，这里可能不适合你。遇到明显偏低的报价，建议先核实号池来源、实际调用的模型和计费口径。
          </p>
          <div class="cta-buttons">
              <a href="https://api.ahua.live/login" target="_top" class="btn btn-primary">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15.59 14.37a6 6 0 0 1-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 0 0 6.16-12.12A14.98 14.98 0 0 0 9.631 8.41m5.96 5.96a14.926 14.926 0 0 1-5.841 2.58m-.119-8.54a6 6 0 0 0-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 0 0-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 0 1-2.448-2.448 14.9 14.9 0 0 1 .06-.312m-2.24 2.39a4.493 4.493 0 0 0-1.757 4.306 4.493 4.493 0 0 0 4.306-1.758M16.5 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z" />
                  </svg>
                  VIP 登录
              </a>
              <a href="#quick-start" class="btn btn-secondary">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
                  </svg>
                  接入指南
              </a>
              <a href="#vip-support" class="btn btn-secondary">售后支持</a>
          </div>

          <!-- API 代码预览 -->
          <div class="hero-code-preview">
              <div class="code-window">
                  <div class="code-window-header">
                      <div class="code-window-dots">
                          <div class="code-window-dot"></div>
                          <div class="code-window-dot"></div>
                          <div class="code-window-dot"></div>
                      </div>
                      <div class="code-window-title">api-request.sh</div>
                      <div class="code-window-actions">
                          <button type="button" id="request-copy" class="code-copy-btn" aria-label="复制 cURL 命令" @click="copy">
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" />
                              </svg>
                              复制
                          </button>
                      </div>
                  </div>
                  <div class="code-window-body">
                      <pre class="request-command"><code id="request-command" ref="content"><span class="code-keyword">curl</span> <span class="code-url">https://api.ahua.live/v1/chat/completions</span> \
-H <span class="code-string">"Content-Type: application/json"</span> \
-H <span class="code-string">"Authorization: Bearer $API_KEY"</span> \
-d <span class="code-string">'</span><span class="code-bracket">{</span>
  <span class="code-key">"model"</span>: <span class="code-value">"YOUR_MODEL_ID"</span>,
  <span class="code-key">"messages"</span>: <span class="code-bracket">[{</span><span class="code-key">"role"</span>: <span class="code-value">"user"</span>, <span class="code-key">"content"</span>: <span class="code-value">"Hello!"</span><span class="code-bracket">}]</span>
<span class="code-bracket">}</span><span class="code-string">'</span></code></pre>
                      <div class="response-indicator">
                          <span class="response-time">先设置环境变量 API_KEY，再将 YOUR_MODEL_ID 替换为控制台中的模型 ID。</span>
                      </div>
                      <p id="request-copy-status" class="response-time" role="status">{{ status }}</p>
                  </div>
              </div>
          </div>
      </section>
</template>
