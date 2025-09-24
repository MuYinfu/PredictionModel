# Zhuimi Monorepo

一个基于 Vue 3 + TypeScript 的现代化 monorepo 项目，包含管理后台、用户前端和共享代码库。

## 📦 项目结构

```
zhuimi-monorepo/
├── packages/
│   ├── admin/          # 管理后台系统
│   ├── client/         # 用户前端系统
│   ├── frontend/       # 原有前端代码（待迁移）
│   └── shared/         # 共享代码库
├── package.json        # 根配置文件
├── pnpm-workspace.yaml # workspace 配置
└── README.md
```

## 🚀 快速开始

### 环境要求

- Node.js >= 16.0.0
- pnpm >= 8.0.0

### 安装依赖

```bash
pnpm install
```

### 开发模式

```bash
# 同时启动管理后台和用户前端
pnpm dev

# 单独启动管理后台
pnpm dev:admin

# 单独启动用户前端
pnpm dev:client

# 启动原有前端（待迁移）
pnpm dev:frontend
```

### 构建项目

```bash
# 构建所有包
pnpm build

# 单独构建
pnpm build:admin
pnpm build:client
pnpm build:shared
```

### 预览构建结果

```bash
# 预览所有应用
pnpm preview

# 单独预览
pnpm preview:admin
pnpm preview:client
```

## 📋 可用脚本

### 开发相关

- `pnpm dev` - 启动所有开发服务器
- `pnpm dev:admin` - 启动管理后台开发服务器
- `pnpm dev:client` - 启动用户前端开发服务器

### 构建相关

- `pnpm build` - 构建所有包
- `pnpm build:shared` - 构建共享代码库
- `pnpm build:admin` - 构建管理后台
- `pnpm build:client` - 构建用户前端

### 代码质量

- `pnpm lint` - 检查所有包的代码质量
- `pnpm lint:fix` - 自动修复代码质量问题
- `pnpm type-check` - 类型检查所有包

### 测试相关

- `pnpm test` - 运行所有测试
- `pnpm test:admin` - 运行管理后台测试
- `pnpm test:client` - 运行用户前端测试

### 清理相关

- `pnpm clean` - 清理所有构建产物
- `pnpm clean:admin` - 清理管理后台构建产物
- `pnpm clean:client` - 清理用户前端构建产物

## 📁 包说明

### @zhuimi/admin

管理后台系统，提供：

- 用户管理
- 系统设置
- 数据统计
- 权限管理

**技术栈：** Vue 3 + TypeScript + Naive UI + Vite

### @zhuimi/client

用户前端系统，提供：

- 用户注册/登录
- 个人中心
- 设置页面
- 用户交互功能

**技术栈：** Vue 3 + TypeScript + Naive UI + Vite

### @zhuimi/shared

共享代码库，包含：

- 通用类型定义
- 工具函数
- 常量定义
- API 客户端

**技术栈：** TypeScript + Rollup

## 🛠️ 开发指南

### 添加新依赖

```bash
# 为特定包添加依赖
pnpm --filter admin add vue-router
pnpm --filter client add axios
pnpm --filter shared add lodash

# 添加开发依赖
pnpm --filter admin add -D @types/node
```

### 包间依赖

```bash
# 让 admin 包依赖 shared 包
pnpm --filter admin add @zhuimi/shared@workspace:*
```

### 代码提交

项目使用 Conventional Commits 规范：

```bash
# 使用交互式提交
pnpm commit

# 或直接提交
git commit -m "feat(admin): add user management page"
```

## 🔧 配置说明

### Workspace 配置

项目使用 pnpm workspace 管理多包，配置文件：`pnpm-workspace.yaml`

### 代码质量

- ESLint：代码质量检查
- Prettier：代码格式化
- Husky：Git hooks
- lint-staged：暂存区代码检查
- Commitlint：提交信息规范

### 构建工具

- Vite：前端构建工具
- Rollup：共享库构建工具
- TypeScript：类型检查

## 📝 开发规范

### 目录结构

```
packages/[package-name]/
├── src/
│   ├── components/     # 组件
│   ├── views/         # 页面
│   ├── stores/        # 状态管理
│   ├── router/        # 路由配置
│   ├── utils/         # 工具函数
│   ├── types/         # 类型定义
│   └── main.ts        # 入口文件
├── public/            # 静态资源
├── package.json       # 包配置
└── vite.config.ts     # 构建配置
```

### 命名规范

- 文件名：kebab-case
- 组件名：PascalCase
- 变量名：camelCase
- 常量名：UPPER_SNAKE_CASE

### Git 提交规范

- `feat`: 新功能
- `fix`: 修复问题
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建/工具相关

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支：`git checkout -b feature/amazing-feature`
3. 提交更改：`git commit -m 'feat: add amazing feature'`
4. 推送分支：`git push origin feature/amazing-feature`
5. 提交 Pull Request

## 📄 许可证

[MIT License](LICENSE)

## 🆘 问题反馈

如果您遇到任何问题，请在 [Issues](https://github.com/your-repo/issues) 中反馈。
