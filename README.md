# HantKoreaWebSite

HantKorea 的双语个人网站。采用原生 HTML、CSS、JavaScript 构建，无前端框架、无运行时依赖、无第三方字体或图片 CDN，适合 Cloudflare Pages 静态托管。

## Features

- 中文默认，支持中英文切换（记住浏览器语言选择）
- 响应式布局，适配桌面、平板和手机
- 轻量原生实现，无 npm install / build 依赖
- 尊重系统减少动态效果偏好
- 基础安全响应头与静态资源缓存策略
- 自定义 404 页面

## Local preview

直接用浏览器打开根目录的 `index.html` 即可预览。网站不依赖本地服务器。

## Deploy to Cloudflare Pages (Free)

1. 登录 Cloudflare Dashboard。
2. 打开 **Workers & Pages**，选择 **Create application → Pages → Connect to Git**。
3. 选择 GitHub 仓库 `HITUO/HantKoreaWebSite`。
4. Production branch 选择 `main`。
5. Framework preset 选择 **None**。
6. Build command 留空（或按 Cloudflare 静态 HTML 指引填写 `exit 0`）。
7. Build output directory 填写 `.`（仓库根目录）。
8. 点击 Save and Deploy。首次部署完成后会分配 `<project-name>.pages.dev` 地址。

后续推送到 `main` 会自动触发部署。请在 Cloudflare Pages 项目设置中确认生产分支与输出目录。

## Project structure

```
.
├── index.html
├── 404.html
├── favicon.svg
├── robots.txt
├── _headers
├── LICENSE
└── assets
    ├── css/style.css
    └── js/app.js
```

## Notes

- 本站不收集表单数据，不设置虚构的邮箱或联系方式。
- 项目卡片中的 SKYBOUND、CGPTT 为项目展示入口；当前外链统一指向 GitHub 个人主页，待对应公开项目 URL 确认后可替换为直达链接。
- MIT License 保留原样。
