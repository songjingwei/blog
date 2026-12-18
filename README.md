# 极简博客（Astro + Bun）

手写文章放在 `src/content/posts/`，构建后是纯静态页面。

## 开发

Astro 7 要求 **Node ≥ 22.23.4**（项目根目录有 `.node-version`）。

若你装过 [fnm](https://github.com/Schniz/fnm)，在 `blog` 目录直接：

```bash
bun install
bun run dev
```

`predev` 会自动 `fnm install 22.23.4`，并用该版本跑 Astro。

若不用 fnm，请先升级本机 Node，再在项目里执行：

```bash
fnm use   # 或 nvm use / 手动切到 22.23.4
node -v   # 应 ≥ v22.23.4
bun run dev
```

或使用后台开发服务器（见 `AGENTS.md`）：

```bash
bun astro dev --background
```

## 写作

1. 在 `src/content/posts/` 新建 `.md` 文件
2. 参考 `how-to-write.md` 里的 frontmatter
3. 站点名、简介、作者：`src/consts.ts`
4. 关于页：`src/pages/about.astro`

## 部署（暂无自定义域名）

1. `bun run build`，上传 `dist/` 到任意静态托管
2. **Cloudflare Pages**：连接 Git 仓库，构建命令 `bun run build`，输出目录 `dist`
3. 拿到临时 `*.pages.dev` 地址后，把 `src/consts.ts` 的 `SITE_URL` 和 `astro.config.mjs` 的 `site` 改成该地址

## 前端框架

当前未集成 React / **Solid** 等框架——对以阅读为主的博客足够轻。若以后要加客户端交互（搜索、评论组件等）：

```bash
bun astro add solid
```

再在页面里用 `client:load` 挂载 Solid 组件即可。
