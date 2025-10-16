# @ai/request

基于 Axios 的请求工具包，提供开箱即用的实例与可配置的工厂函数，内置拦截器、统一响应结构与可选的认证/加载钩子。

## 特性

- 默认实例 `http`，即用型 GET/POST/PUT/DELETE/PATCH 方法。
- 工厂函数 `createRequest`，支持自定义 `baseURL`、认证、加载与响应处理。
- 内置拦截器：自动注入 `Authorization`（可禁用），统一处理响应结构 `{ code, message, data }`。
- 扩展配置：`showLoading`、`ignoreAuth` 以及一组钩子函数。
- Vue 插件：全局挂载 `$http` 并通过 `provide` 注入。

## 安装

在 monorepo 中已作为 workspace 包存在，应用内直接引用：

```json
{
  "dependencies": {
    "@ai/request": "workspace:^"
  }
}
```

或在外部项目：`pnpm add @ai/request axios`

## 快速上手

### 1) 使用默认实例

```ts
// 任意组件或模块
import http from '@ai/request'

// 指定返回数据的类型
type User = { id: string; name: string }

async function fetchUser(id: string) {
  const data = await http.get<User>(`/common/api/user/${id}`)
  return data
}
```

默认响应结构为：`{ code: number; message: string; data: T }`，当 `code !== 200` 时会 `Promise.reject`。

### 2) 使用工厂函数并自定义配置

```ts
import { createRequest } from '@ai/request'

const api = createRequest({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  // 认证：从自定义位置读取 token
  getToken: () => localStorage.getItem('token'),
  // 自定义设置 token（默认是添加到 Authorization）
  onSetToken: (config, token) => {
    if (token && !config.ignoreAuth) {
      config.headers.Authorization = `Bearer ${token}`
    }
  },
  // 加载态钩子（可配合 UI 展示/隐藏 loading）
  onRequestStart: config => {
    if (config.showLoading) {
      // showGlobalLoading()
    }
  },
  onRequestEnd: config => {
    if (config?.showLoading) {
      // hideGlobalLoading()
    }
  },
  // 覆盖默认响应处理（返回值不为 undefined 将作为最终数据）
  onResponseSuccess: response => {
    const { data } = response
    if (data.code === 0) return data.data // 兼容后端返回 code=0 的场景
    // 返回 undefined 时走默认处理（code!==200 则 reject）
  },
  // 自定义错误处理
  onResponseError: async error => {
    // notify(error)
    return Promise.reject(error)
  },
})

// 使用
type ListItem = { id: string; title: string }
api.get<ListItem[]>('/common/api/list', { params: { page: 1 } })
```

### 3) 扩展配置项与类型

```ts
// 通过 d.ts 对 axios 的配置进行了扩展
interface AxiosRequestConfig {
  showLoading?: boolean // 请求期间显示 loading
  ignoreAuth?: boolean // 跳过自动注入 Authorization
}

// RequestOptions 还支持以下钩子：
type RequestOptions = {
  getToken?: () => string | null
  onSetToken?: (
    config: InternalAxiosRequestConfig,
    token: string | null
  ) => void
  onRequestStart?: (config: InternalAxiosRequestConfig) => void
  onRequestEnd?: (config: InternalAxiosRequestConfig) => void
  onResponseSuccess?: <T>(
    response: AxiosResponse<{ code: number; message: string; data: T }>
  ) => T | undefined
  onResponseError?: (error: unknown) => Promise<unknown>
} & AxiosRequestConfig
```

### 4) 作为 Vue 插件使用

```ts
// main.ts
import { createApp, inject } from 'vue'
import requestPlugin from '@ai/request/src/plugin'
import App from './App.vue'

const app = createApp(App)
app.use(requestPlugin)
app.mount('#app')

// 组件内（选其一）：
// 1) this.$http（选项式 API）
// 2) inject 注入（组合式 API）
const http = inject('$http') as ReturnType<
  typeof import('@ai/request').createRequest
>
```

> 插件会在 `app.config.globalProperties.$http` 挂载默认实例，并通过 `app.provide('$http', http)` 提供注入。

## 设计与约定

- 响应结构约定：后端返回 `{ code, message, data }`；默认以 `code === 200` 视为成功。
- 认证默认从 `localStorage.getItem('token')` 读取并注入 `Authorization: Bearer <token>`，可通过 `ignoreAuth` 或 `onSetToken` 覆盖。
- `showLoading` 与 `onRequestStart/onRequestEnd` 搭配，用于全局或局部的加载可视化。
- 如需完全自定义响应处理，可在 `onResponseSuccess` 返回真正的数据以绕过默认逻辑。

## 开发与构建

```bash
pnpm --filter @ai/request build   # 构建 TypeScript
```

## 变更日志

- 0.0.1 初始版本：默认实例与工厂函数、拦截器与插件、类型扩展。
