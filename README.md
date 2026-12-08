# Ahua API Homepage

为 New API 提供可嵌入的 Vue 3 首页，使用 Vite 构建。

## 本地开发

使用 Node.js 22.12 或更高的 22.x 版本，在项目目录运行：

```sh
npm ci
npm run dev
```

`npm run build` 生成 `dist/`，`npm run preview` 可在本地预览该构建。

## 项目结构

- `src/App.vue` 组合首页各区块。后续的在线助手可以作为独立组件挂载在这里。
- `src/components/` 存放模型列表、公告、用量、接入指南和售后等组件。
- `src/lib/newApi.js` 封装接口请求、同源会话检查和额度格式化。
- `public/` 存放两个可选 Logo 和售后二维码，构建后保留原有 URL。

## 发布和嵌入

1. 在 GitHub 仓库的 **Settings → Pages → Source** 选择 **GitHub Actions**。
2. 推送到 `main`，或在 Actions 页面手动运行 **Deploy homepage**。工作流构建并发布 `dist/`。
3. 发布成功后，将 Pages 显示的站点地址填入 New API 后台的 **设置 → 首页内容** 并保存。默认项目地址为 `https://ahua-tan.github.io/ahuaapi-homepage/`。

也可以把 `dist/` 中的文件部署到自己的静态服务器。构建使用相对资源路径，嵌入时请使用带结尾 `/` 的目录地址。

通过 GitHub Pages 嵌入时，访客可通过“到控制台查看”查询今日调用量和剩余额度。若需在首页显示个人统计，请将首页托管在与 API 相同的源（`https://api.ahua.live`），并使用已登录的账号访问。

### Logo 设置

在 New API 后台 → **设置** → **Logo**，填写已发布站点下对应 SVG 的地址。以下示例使用默认 Pages 域名。

**3D 立体风格：**
```
https://ahua-tan.github.io/ahuaapi-homepage/logo-A1.svg
```

**多层线框风格：**
```
https://ahua-tan.github.io/ahuaapi-homepage/logo-C2.svg
```

## 特性

- 现代玻璃拟态设计
- 动态渐变背景
- AI 模型展示
- 功能卡片
- 响应式布局
- 深色主题适配

## License

MIT
## 在线 AI 助手与本人接待

首页右下角的「问 Ahua」使用 Chatwoot **API 类型收件箱**。访客和坐席在同一对话中交流。入口未配置时会显示已有的 QQ 售后渠道。

### 配置收件箱和机器人

1. 在 Chatwoot 创建专用于匿名访客的 API 收件箱，记录它的公开 `identifier` 和后台数字 ID。将自己的坐席加入收件箱，显示名称设为「Ahua 本人」。在手机登录这个坐席账号并开启会话分配通知。
2. 创建名为「Ahua AI 助手」的 AgentBot，绑定到上述收件箱并启用。将 **AgentBot 的 outgoing URL** 设置为 `https://你的服务域名/webhooks/chatwoot`。使用支持签名 AgentBot webhook 的 Chatwoot 版本。记录该机器人的 token 和 webhook 签名 secret。管理员或坐席的 API token 需能读取该收件箱的会话并分配给本人。
3. 复制 `.env.server.example` 为 `.env.server`，填写 Chatwoot 域名、账号 ID、收件箱数字 ID、本人坐席 ID 和上一步的服务端凭据。`AHUA_MODEL` 填账号能用的模型 ID，`AHUA_API_KEY` 建议用客服专用限额令牌。未配置模型时，服务会将咨询转给本人。
4. 在常驻服务器上使用 Node.js 22.18 或更高的兼容版本，运行 `npm run assistant`。默认监听本机 3100 端口，将 HTTPS webhook 路径反向代理至该端口。以单实例运行，并让 `CHAT_DB` 指向持久化可写目录中的 SQLite 文件，以便重启后继续重试。GitHub Pages 负责前端发布，机器人服务单独运行。
5. 本地将 `.env.example` 复制为 `.env.local`。在 Pages 中使用仓库 **Settings → Secrets and variables → Actions → Variables**。两处均只需填写 `VITE_CHATWOOT_URL` 和 `VITE_CHATWOOT_INBOX_IDENTIFIER`。修改后重新构建。模型密钥、机器人 token、签名 secret 和坐席 token 均保存在服务器。确保浏览器可从实际首页域名访问 Chatwoot 的 `/public/api/`。

### 验收

运行 `npm test` 和 `npm run build`。上线后，使用实际嵌入的桌面首页发一条接入问题，再点「找 Ahua 本人」。在手机检查分配通知和聊天记录，亲自回复一条消息，然后在访客原窗口检查回复。窗口打开时每三秒刷新。会话依赖当前浏览器站点存储，禁用存储时仅在当前页面保留。模型请求失败时自动转人工，分配成功后发布转接提示。
