<script setup>
import { useCopy } from '../composables/useCopy.js'

const qrUrl = `${import.meta.env.BASE_URL}assets/qq-support-channel.jpg`
const { content, status, copy } = useCopy('反馈模板')
</script>

<template>
<section id="vip-support" class="support" aria-labelledby="vip-support-heading">
            <div class="section-header">
                <h2 id="vip-support-heading" class="section-title">VIP 售后</h2>
                <p class="section-desc">加入 QQ 频道查看服务公告和交流接入问题。</p>
            </div>
            <div class="support-card support-channel" aria-labelledby="support-channel-heading">
                <div>
                    <span class="support-channel-platform">QQ 频道</span>
                    <h3 id="support-channel-heading">Ahua API 售后交流频道</h3>
                    <p>用 QQ 扫码加入。手机浏览时，可以点开原图查看或保存二维码。</p>
                    <p class="support-channel-id">频道号 <code>pd46252507</code></p>
                </div>
                <a class="support-channel-qr" :href="qrUrl" target="_blank" rel="noopener">
                    <img :src="qrUrl" width="1071" height="1610" loading="lazy" alt="加入 Ahua API 售后交流频道的二维码">
                    <span>查看二维码原图</span>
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
                        <p>先查看控制台的充值记录。若记录与支付结果不一致，反馈时附上站内订单号和支付时间。</p>
                    </details>
                    <details>
                        <summary>模型调用报错、限流或超时</summary>
                        <p>核对客户端里的 Base URL 和模型 ID。反馈时附上客户端、错误码和错误原文，有请求 ID 也一并提供。</p>
                    </details>
                </div>
                <div class="support-card">
                    <h3>问题反馈</h3>
                    <p>可以在频道交流一般接入问题。账号和充值问题请通过开通时的对接渠道私下反馈。</p>
                    <pre id="support-template" ref="content" class="support-template">账号用户名或用户 ID：
问题类型（账号 / 充值 / 调用）：
发生时间（含时区）：
问题描述：
订单号（仅充值问题）：
客户端、模型 ID、错误提示、请求 ID（仅调用问题）：</pre>
                    <button type="button" id="support-copy" class="btn btn-secondary" @click="copy">复制反馈模板</button>
                    <p id="support-copy-status" class="support-copy-status" role="status">{{ status }}</p>
                    <p class="support-note">请勿在频道公开账号信息、订单号或支付截图。发日志前请遮盖密码、验证码和 API Key。</p>
                </div>
            </div>
        </section>
</template>
