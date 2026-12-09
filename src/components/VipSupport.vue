<script setup>
import { useCopy } from '../composables/useCopy.js'

const email = 'support@ahua.live'
const group = '335322609'
const qrUrl = `${import.meta.env.BASE_URL}assets/qq-support-group.webp`
const { content, status, copy } = useCopy('反馈模板')
</script>

<template>
  <section id="vip-support" class="support" aria-labelledby="vip-support-heading">
    <div class="section-header">
      <h2 id="vip-support-heading" class="section-title">售后支持</h2>
    </div>

    <div class="support-card support-contact">
      <h3>售后邮箱</h3>
      <a class="support-email" :href="`mailto:${email}`">{{ email }}</a>
      <p>账号、充值和模型调用问题请发邮件，附上发生时间和错误提示。请勿发送密码、验证码或 API Key。</p>
    </div>

    <div class="support-card support-group">
      <div>
        <h3>AhuaAPI 售后交流 QQ 群</h3>
        <p>在 QQ 搜索群号或扫码加入，交流常见接入问题。</p>
        <p class="support-group-id">群号 <code>{{ group }}</code></p>
      </div>
      <a class="support-group-qr" :href="qrUrl" target="_blank" rel="noopener">
        <img :src="qrUrl" width="588" height="882" loading="lazy" decoding="async" alt="AhuaAPI 售后交流 QQ 群二维码">
        <span>查看入群二维码</span>
      </a>
    </div>

    <div class="support-grid">
      <div class="support-card">
        <h3>常见问题</h3>
        <details>
          <summary>登录失败或提示无权限</summary>
          <p>确认访问的是 api.ahua.live，且使用了开通时的账号。反馈时附上页面提示和发生时间。</p>
        </details>
        <details>
          <summary>已支付，余额还没到账</summary>
          <p>先查看控制台的充值记录。若记录与支付结果不一致，请邮件反馈站内订单号和支付时间。</p>
        </details>
        <details>
          <summary>模型调用报错、限流或超时</summary>
          <p>核对客户端里的 Base URL 和模型 ID。反馈时附上客户端、错误码和错误原文，有请求 ID 也一并提供。</p>
        </details>
      </div>
      <div class="support-card">
        <h3>邮件反馈模板</h3>
        <pre ref="content" class="support-template">账号用户名或用户 ID：
问题类型（账号 / 充值 / 调用）：
发生时间（含时区）：
问题描述：
订单号（仅充值问题）：
客户端、模型 ID、错误提示、请求 ID（仅调用问题）：</pre>
        <button type="button" class="btn btn-secondary" @click="copy">复制反馈模板</button>
        <p class="support-copy-status" role="status">{{ status }}</p>
      </div>
    </div>
  </section>
</template>
