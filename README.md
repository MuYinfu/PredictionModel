# Zhuimi Monorepo

一个基于 Vue 3 + TypeScript 的多包前端项目，包含两个应用（管理后台与用户前端）以及三个共享包。本文档为根目录说明，覆盖项目结构、开发与构建、环境变量、常用脚本与规范。

## 项目结构

```
zhuimi-monorepo/
├── apps/
│   ├── admin-dashboard/   # 管理后台应用（Vue3 + Element Plus）
│   └── web-app/           # 面向用户的前端应用（聊天/交互）
├── packages/
│   ├── cache/             # @ai/cache 本地/会话/Cookie 缓存工具
│   ├── request/           # @ai/request Axios 封装与请求工具
│   └── reset-css/         # @ai/reset-css 现代化 CSS 重置与规范
├── package.json           # 根脚本与工程化配置
├── pnpm-workspace.yaml    # Workspace 配置（包含 apps/* 与 packages/*）
└── README.md
```

## 环境与依赖

- Node.js >= 16.0.0
- pnpm >= 8.0.0

安装依赖：

```
pnpm install
```

首次安装会自动执行 `prepare` 安装 Husky Git hooks（如未安装可手动执行 `pnpm prepare`）。

## 开发与预览

- 同时启动两个应用：`pnpm dev`
- 仅启动管理后台：`pnpm dev:admin`（默认端口 8080）
- 仅启动用户前端：`pnpm dev:web`（默认端口 8081）

构建产物预览：

- 管理后台：`pnpm preview:admin`（默认端口 3001）
- 用户前端：`pnpm preview:web`（默认端口 3000）
- 同时预览：`pnpm preview:all`

## 构建与质量

- 构建所有：`pnpm build`
- 构建管理后台：`pnpm build:admin`
- 构建用户前端：`pnpm build:web`
- Lint 全仓库：`pnpm lint`，自动修复：`pnpm lint:fix`
- 代码格式：`pnpm format` 或检查：`pnpm format:check`
- 类型检查：`pnpm type-check:all`

## 环境变量

两个应用的 `.env`/`.env.production` 均支持以下变量：

- `VITE_API_BASE_URL` 后端 API 基地址（如 `http://127.0.0.1:8081`）
- `VITE_APP_BASE_PATH` 应用部署基础路径（Web App 常用 `/web/`，Admin 常用 `/admin/`）

示例（web-app）：

```
# apps/web-app/.env
VITE_API_BASE_URL=http://10.7.95.59:8081
VITE_APP_BASE_PATH=/

# apps/web-app/.env.production
VITE_API_BASE_URL=http://127.0.0.1:8081
VITE_APP_BASE_PATH=/web/
```

示例（admin-dashboard）：

```
# apps/admin-dashboard/.env
VITE_API_BASE_URL=http://10.7.95.59:8081
VITE_APP_BASE_PATH=/

# apps/admin-dashboard/.env.production
VITE_API_BASE_URL=http://101.200.230.25:8081
VITE_APP_BASE_PATH=/admin/
```

提示：端口与基础路径可在各应用的 `vite.config.ts` 调整（`server.port` 与 `base`）。

## 应用与包说明

- 管理后台（`apps/admin-dashboard`）
  - 技术栈：Vue3、Element Plus、Pinia、Vite
  - 常用脚本：`pnpm --filter admin-dashboard dev|build|preview`

- 用户前端（`apps/web-app`）
  - 技术栈：Vue3、Element Plus、Pinia、Vite、Markdown/Highlight 渲染链
  - 特色：消息流式输出、自动贴底、上拉加载更多、消息编辑/复制等功能
  - 常用脚本：`pnpm --filter web-app dev|build|preview`

- 共享包
  - `@ai/cache`：提供 localStorage/sessionStorage/Cookie 等缓存工具
  - `@ai/request`：Axios 封装与请求工具（入口 `packages/request/src/index.ts`）
  - `@ai/reset-css`：现代化 CSS Reset/Normalize（详见其 README）

## 常用工作流

- 按应用/包安装依赖：`pnpm --filter web-app add xxx`
- 以 workspace 方式互相依赖：`pnpm --filter admin-dashboard add @ai/cache@workspace:^`
- 交互式提交：`pnpm commit`（Commitizen + Conventional Commits）

## 工程化与规范

- ESLint、Prettier、Commitlint、Husky、lint-staged 已在根配置
- Monorepo 使用 `pnpm-workspace.yaml` 管理（包含 `apps/*` 与 `packages/*`）
- 代码命名建议：文件 `kebab-case`、组件 `PascalCase`、变量 `camelCase`、常量 `UPPER_SNAKE_CASE`

## 疑难排查

- 端口占用：修改各应用 `vite.config.ts` 中的 `server.port`
- 预览路径异常：确认 `VITE_APP_BASE_PATH` 与部署路径一致
- Git hooks 无效：执行 `pnpm prepare` 并确认 `.husky/` 已安装

## 贡献

- Fork 仓库并创建特性分支
- 使用规范化提交（`pnpm commit`）
- 提交 PR 并附上说明与验证步骤

## 许可证

MIT

## 目录与别名说明

- 两个应用均使用 `@` 作为源码别名，指向各自的 `src` 目录（在 `vite.config.ts` 的 `resolve.alias` 设置）。
- 前端资源与页面位于 `apps/*/src`，静态资源位于 `apps/*/public`。
- 共享包入口按约定使用 `packages/*/src/index.ts`。

## Workspace 操作速览

- 按应用运行脚本：`pnpm --filter web-app dev`、`pnpm --filter admin-dashboard build`
- 在某个包内安装依赖：`pnpm --filter @ai/cache add js-cookie`
- 让应用依赖本地包：`pnpm --filter web-app add @ai/request@workspace:^`
- 仅 Lint 某个应用：`pnpm --filter web-app lint`
- 仅类型检查：`pnpm --filter admin-dashboard type-check`

## 创建新包示例

1. 在 `packages/` 下新增目录，如 `packages/utils/`，并创建最小 `package.json`：

```json
{
  "name": "@ai/utils",
  "version": "0.0.1",
  "type": "module",
  "main": "./src/index.ts",
  "scripts": { "build": "tsc" }
}
```

2. 新建 `src/index.ts`：

```ts
export const sum = (a: number, b: number) => a + b
```

3. 构建并在应用中引用：

```
pnpm --filter @ai/utils build
pnpm --filter web-app add @ai/utils@workspace:^
```

## 部署指南（Nginx 示例）

生产构建：

```
pnpm build:web
pnpm build:admin
```

静态托管时请根据各应用的 `VITE_APP_BASE_PATH` 配置 `base` 路径：

```nginx
# Web App，生产基础路径一般为 /web/
location /web/ {
  root   /var/www/zhuimi;
  try_files $uri $uri/ /web/index.html;
}

# Admin Dashboard，生产基础路径一般为 /admin/
location /admin/ {
  root   /var/www/zhuimi;
  try_files $uri $uri/ /admin/index.html;
}
```

如需 API 反向代理（示例）：

```nginx
location /common/ {
  proxy_pass http://127.0.0.1:8081;
  proxy_set_header Host $host;
  proxy_set_header X-Real-IP $remote_addr;
}
```

## 调试技巧

- 代理日志：两个应用在 `vite.config.ts` 已开启代理回调日志，便于定位后端响应与错误。
- 关闭自动滚动调试：若需要查看消息列表高度与滚动行为，可临时在组合式中打印 `scrollHeight` 或降低自动滚动窗口期。
- 定位构建路径问题：确认 `VITE_APP_BASE_PATH` 与部署目录一致，否则刷新子路径可能出现 404。

## 常见问题拓展

- 页面空白或资源 404：检查 `base` 与 `VITE_APP_BASE_PATH` 是否一致，并按上方 Nginx 示例配置 `try_files`。
- 端口占用：修改各应用 `vite.config.ts` 的 `server.port`（默认 admin 8080、web 8081）。
- CORS/跨域：开发模式下使用代理；生产环境需在反向代理或后端开放对应域名的跨域策略。
- Husky 未生效：执行 `pnpm prepare`，确认 `.husky/` 已安装并有权限。
- Node/Pnpm 版本差异：严格遵循根 `package.json` 的 `engines` 与 `packageManager` 版本。
