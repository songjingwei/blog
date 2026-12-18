---
title: 如何在本站发文
description: 新建一篇 Markdown，保存，推送，就完成了。
pubDate: 2026-03-23
draft: false
---

在 `src/content/posts/` 下新建 `你的文件名.md`（文件名会成为网址里的一段，例如 `how-to-write`）。

文首写上 frontmatter：

```yaml
---
title: 文章标题
description: 一句话摘要（可选）
pubDate: 2026-03-23
draft: false
tags:
  - 生活
  - 技术
keywords:
  - 可选同义词
---
```

- `tags`：会显示在文章页，点击可到搜索；也参与排序。
- `keywords`：不展示，适合缩写、别名，只进搜索索引。

若还想藏着不写出去，把 `draft` 设为 `true` 即可。

本地预览：

```bash
bun run dev
```

构建静态站：

```bash
bun run build
```

产物在 `dist/`，可部署到 Cloudflare Pages、Vercel 等任意静态托管。域名就绪后，记得改 `src/consts.ts` 里的 `SITE_URL`，RSS 需要正确的绝对地址。
