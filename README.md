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
## 在线 AI 助手与真人客服

「问 AI 助手」默认打开文档问答。访客点「转人工」后进入 Chatwoot 留言界面，发出第一条留言才会创建会话。人工回复仍显示在首页的人工对话里。

### 配置并部署 AI

GitHub Pages 负责首页。Cloudflare Worker 接收提问、检索文档并调用 Ahua API。在仓库 **Settings → Secrets and variables → Actions** 配置以下项目。

| 位置 | 名称 | 值 |
| --- | --- | --- |
| Secrets | `AHUA_API_KEY` | 用于助手的 Ahua API 令牌。建议单独设额度 |
| Secrets | `CLOUDFLARE_API_TOKEN` | 有该账号 Workers Scripts 编辑权限的 Cloudflare API Token |
| Variables | `CLOUDFLARE_ACCOUNT_ID` | Cloudflare 账号 ID |
| Variables | `AHUA_MODEL` | 该令牌可用、支持 Chat Completions 的模型 ID |

在 Cloudflare 账号启用 `workers.dev` 子域，然后到仓库的 **Actions → Deploy homepage → Run workflow** 运行。工作流从 `https://api.ahua.live/ahuaapi-doc/` 提取文档正文，更新 Worker，再使用 Worker 公共地址构建并发布首页。文档改版后重新运行该工作流即可更新索引。

`AHUA_API_KEY` 通过 GitHub Actions Secret 写入 Worker。前端构建只读取 Worker 地址。提问接口默认允许 `https://ahua-tan.github.io` 和 `https://api.ahua.live`，在 `worker/wrangler.toml` 可以调整来源和每分钟的请求限制。本地可用 `VITE_ASSISTANT_URL` 指定测试环境的 Worker 地址。

Chatwoot 收件箱的公开配置在 Pages 工作流里，可用 `VITE_CHATWOOT_URL` 和 `VITE_CHATWOOT_INBOX_IDENTIFIER` 覆盖。用手机登录 Chatwoot 后，可以在「Ahua 首页客服」查看和回复访客留言。
