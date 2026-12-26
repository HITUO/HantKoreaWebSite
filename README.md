# HantKoreaWebSite

HantKorea 的个人作品集与学习门户，使用原生 HTML、CSS、JavaScript 构建，部署于 Cloudflare Pages。

## 内容结构

- 首页：个人介绍、GitHub 头像、精选项目、GitHub 公开活动与仓库列表
- 项目中心：SKYBOUND、CGPTT 与网站项目
- 洛谷个人主页：关联 UID 1109082，提供个人主页、提交记录与训练入口
- SKYBOUND 独立项目介绍页
- CGPTT 独立项目介绍页
- C++ 学习中心：线段树、逆序对、FastIO 等学习笔记
- SEO：独立页面标题与描述、canonical、Open Graph、Person JSON-LD、robots.txt、sitemap.xml
- 移动端：响应式布局、可访问导航、窄屏卡片布局

## 技术

- 原生 HTML5 / CSS3 / JavaScript
- GitHub 公共 API（首页活动和仓库列表；接口不可用时显示备用信息）
- 无构建工具、无 npm 依赖
- Cloudflare Pages 静态托管

## 本地预览

直接打开根目录 index.html 可预览静态页面。首页 GitHub 动态读取需要浏览器联网；多页面建议使用任意本地静态服务器预览。

## Cloudflare Pages

- Production branch: main
- Framework preset: None
- Build command: exit 0
- Build output directory: .
- Root directory: 留空
- 无需添加环境变量

推送到 main 后会由 Cloudflare Pages 自动部署。

## 目录

- index.html
- projects/index.html、projects/skybound/index.html、projects/cgptt/index.html、luogu/index.html
- notes/index.html、notes/segment-tree/index.html、notes/inversions/index.html、notes/fast-io/index.html
- assets/css/portal.css、assets/js/portal.js
- sitemap.xml、robots.txt、404.html、favicon.svg、LICENSE

## Luogu profile

- Profile: https://www.luogu.com.cn/user/1109082
- UID: 1109082
- The site links to the public profile and submission list; it does not request Luogu credentials or store account tokens.
- Live ranking / solved-count values are not hard-coded, so the site never displays stale or invented statistics.

## Profile image

首页目前使用 GitHub 公开头像作为头像来源。如需改成其他照片，请替换首页 img.avatar 的 src，建议将照片放入 assets/images 并使用本地路径。

## Notes

- SKYBOUND 是用于编程学习与娱乐的简化飞行模拟器，不是经认证的飞行训练设备。
- 网站不虚构邮箱、学校、年龄或个人经历。
- MIT License 保留原样。


## Public guestbook (Cloudflare Pages Functions + D1)

- Public page: `/guestbook/`; comments are shared by all visitors and refresh automatically about every 8 seconds.
- API functions: `functions/api/guestbook.js` and `functions/api/guestbook/manage.js`.
- Database schema: run `functions/schema.sql` once in the Cloudflare D1 Console.
- In Cloudflare Pages, add a D1 binding named `DB` pointing to that database.
- Add these Pages environment variables/secrets:
  - `ADMIN_TOKEN`: a long random secret used for owner replies and moderation (secret).
  - `RATE_LIMIT_SALT`: a separate random secret used to hash visitor IPs before rate-limit records are stored (secret).
- The public API limits each IP hash to 3 posts per 10 minutes, uses a hidden honeypot field, validates input lengths, and stores only a salted hash for rate limiting. Comment text is rendered as text, never injected as HTML.
- Until the D1 binding and secrets are configured, the public form reports that the service is not yet configured; the rest of the static site remains available.
