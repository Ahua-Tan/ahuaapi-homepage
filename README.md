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

- `src/App.vue` 组合首页各区块。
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
- 静态渐变背景与系统字体
- AI 模型展示
- 功能卡片
- 响应式布局
- 深色主题适配

## 售后支持

账号、充值和调用问题请发邮件至 `support@ahua.live`。一般接入问题也可在 QQ 群 `335322609` 交流。

## License

MIT
