# k-ui-v1

使用 Nuxt 4、Nuxt UI 和 Tailwind CSS 构建的个人博客。

## 本地开发

使用 Node.js 22.21.0 或兼容版本。运行 `npm ci`、`npm run dev`。
如需覆盖本地配置，将 .env.example 复制为 .env。服务端通过 NUXT_API_BASE 请求公开数据，浏览器通过 NUXT_PUBLIC_API_BASE 请求。开发环境的 /admin 和 /upload 由 nuxt.config.ts 中的 devProxy 转发。

## 部署

1. 运行 `npm run typecheck` 和 `npm run build`。将整个 .output 目录部署到 Node.js 服务器。
2. 在服务进程中设置 .env.example 中的环境变量，并设置 HOST=127.0.0.1 和 PORT=3000。使用 `node .output/server/index.mjs` 启动。生产进程不会自动读取 .env。
3. 将 deploy/nginx.conf 合并到已有站点的 HTTPS server 块。替换旧的 SPA 回退规则，检查上游域名、协议和端口。示例沿用原站 HTTP 上游，生产环境优先使用支持 TLS 的上游或受信内网地址。通过 `nginx -t` 后再重载。
4. 检查首页和文章详情的 HTML、图片路径、/sitemap.xml、/articles.xml 和不存在文章的 404。文章站点地图由 Nitro 生成，缓存一小时。

百度统计默认关闭。沿用原站统计时，将 NUXT_PUBLIC_BAIDU_ID 设为 a42b162bd8bd3beedec555f8a9e83c6f。开发环境不加载统计。

列表按每批 50 条读取，依赖后端返回 pages 或 total。正文使用 Markdown，原始 HTML 按文本显示。
