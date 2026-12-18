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

## 部署：Cloudflare Pages（先用 `*.pages.dev`）

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. 选仓库 `songjingwei/blog`，分支 `main`
3. **Build settings**（建议）：
   - **Framework preset**：`None` 或 `Astro`
   - **Build command**：`bun install && bun run build`
   - **Build output directory**：`dist`
4. **Environment variables**（Production，变量在构建阶段生效）：
   - `NODE_VERSION` = `22.23.4`（或依赖根目录 `.node-version`）
   - `SITE_URL` = `https://<你的项目名>.pages.dev`（创建 Pages 时起的项目名，例如项目叫 `blog` 则为 `https://blog.pages.dev`）
5. 保存并部署；访问地址即为 `https://<项目名>.pages.dev`
6. 若首次没设 `SITE_URL`，部署成功后再补上该变量并 **Retry deployment**，RSS 的绝对链接才会正确

### 保存设置时报 `Invalid request body`

多见于 **Workers 构建** 界面（有「部署命令」那一栏）。按下面填，**不要** 用根目录 `dist` 或 `/`：

| 字段 | 填法 |
|------|------|
| 构建命令 | `bun install && bun run build` |
| **部署命令** | `bun run deploy:cf`（或 `npx wrangler deploy`）——**不要留空** |
| 根目录 | **留空**（不要填 `/`、`dist`） |
| 构建监视 · 包括路径 | **必须留空**（不要填 `*`、`src/**`、`dist/` —— 会 `Invalid request body`） |
| 构建监视 · 排除路径 | **留空**（默认即可，不要手填一串路径） |

仓库内已有 `wrangler.jsonc`（`name` 与项目名一致、`assets` → `./dist`）。

若仍无法保存：见下文 **用 GitHub Actions 部署**（绕过控制台）。

### 用 GitHub Actions 部署（控制台保存失败时）

1. Cloudflare 控制台 → **我的个人资料 → API 令牌** → 创建令牌，权限含 **Account / Cloudflare Pages — Edit** 与 **Workers Scripts — Edit**（或直接用 Wrangler 模板）。
2. 记下 **Account ID**（右侧概览）。
3. GitHub 仓库 **Settings → Secrets and variables → Actions**：
   - Secret：`CLOUDFLARE_API_TOKEN`
   - Secret：`CLOUDFLARE_ACCOUNT_ID`
   - Variables（可选）：`SITE_URL` = `https://jeevsong-blog.pages.dev`
4. push 到 `main` 后 Actions 自动 `bun run build` + `wrangler deploy`（见 `.github/workflows/deploy-cloudflare.yml`）。
5. Cloudflare 里可 **关闭** 该 Worker 的 Git 自动构建，避免和 Actions 重复部署。

### 部署阶段报 `assets` / `directory`

构建已成功、部署失败时：确认已 `push` 含 `wrangler.jsonc` 的代码，且部署命令为 `bun run deploy:cf`。

以后买自定义域名时：在 Pages 里加 **Custom domain**，把 `SITE_URL` 改成新域名后重新部署即可。

本地手动构建：`bun run build`，产物在 `dist/`。

## 前端框架

当前未集成 React / **Solid** 等框架——对以阅读为主的博客足够轻。若以后要加客户端交互（搜索、评论组件等）：

```bash
bun astro add solid
```

再在页面里用 `client:load` 挂载 Solid 组件即可。
