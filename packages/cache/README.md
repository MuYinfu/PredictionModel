# @ai/cache

一个用于处理本地缓存、Cookie和会话层缓存的工具包。

## 功能特点

- 统一的缓存管理接口
- 支持localStorage、sessionStorage和Cookie三种存储方式
- 支持数据过期时间设置
- 支持数据加密（简单的Base64编码）
- 支持前缀管理，避免命名冲突
- 类型安全，完整的TypeScript支持

## 安装

```bash
npm install @ai/cache
# 或
yarn add @ai/cache
```

## 使用方法

### 统一缓存管理

```typescript
import { cache } from '@ai/cache'

// 使用默认存储（localStorage）
cache.set('user', { id: 1, name: 'John' })
const user = cache.get('user')
console.log(user) // { id: 1, name: 'John' }

// 切换默认存储
cache.setDefaultStorage('session')
cache.set('token', 'abc123')

// 使用特定存储
cache.local.set('localData', { value: 'stored in localStorage' })
cache.session.set('sessionData', { value: 'stored in sessionStorage' })
cache.cookie.set('cookieData', { value: 'stored in cookie' })

// 清空所有缓存
cache.clearAll()
```

### 本地存储 (localStorage)

```typescript
import { localStorage } from '@ai/cache'

// 基本用法
localStorage.set('key', 'value')
const value = localStorage.get('key')
console.log(value) // 'value'

// 设置过期时间（单位：秒）
localStorage.set('expiringKey', 'will expire', { expires: 3600 }) // 1小时后过期

// 加密存储
localStorage.set('sensitiveData', { secret: '123456' }, { encrypt: true })

// 检查是否存在
if (localStorage.has('key')) {
  console.log('Key exists!')
}

// 删除
localStorage.remove('key')

// 清空所有
localStorage.clear()

// 获取所有键
const keys = localStorage.keys()
console.log(keys)

// 清理过期缓存
const removedCount = localStorage.clearExpired()
console.log(`Removed ${removedCount} expired items`)
```

### 会话存储 (sessionStorage)

```typescript
import { sessionStorage } from '@ai/cache'

// 用法与localStorage相同
sessionStorage.set('key', 'value')
const value = sessionStorage.get('key')
// ...
```

### Cookie 管理

```typescript
import { cookie } from '@ai/cache'

// 基本用法
cookie.set('key', 'value')
const value = cookie.get('key')

// 设置Cookie选项
cookie.set('userToken', 'abc123', {
  expires: 7, // 7天
  path: '/',
  domain: 'example.com',
  secure: true,
  sameSite: 'strict',
})

// 删除
cookie.remove('key')

// 清空所有
cookie.clear()
```

### 自定义实例

```typescript
import {
  Cache,
  LocalStorageCache,
  SessionStorageCache,
  CookieCache,
} from '@ai/cache'

// 自定义前缀
const myCache = new Cache({ prefix: 'myApp_', defaultStorage: 'session' })

// 自定义本地存储
const myLocalStorage = new LocalStorageCache('custom_')

// 自定义会话存储
const mySessionStorage = new SessionStorageCache('custom_')

// 自定义Cookie
const myCookie = new CookieCache('custom_', {
  path: '/app',
  expires: 30, // 30天
  secure: true,
})
```

## API 参考

### Cache 类

统一管理所有缓存类型的主类。

- `set<T>(key: string, value: T, options?): boolean` - 设置缓存
- `get<T>(key: string): T | null` - 获取缓存
- `remove(key: string): boolean` - 删除缓存
- `clear(): boolean` - 清空默认存储的缓存
- `clearAll(): boolean` - 清空所有存储的缓存
- `has(key: string): boolean` - 检查是否存在某个key
- `keys(): string[]` - 获取所有key
- `size(): number` - 获取缓存数量
- `setDefaultStorage(type: 'local' | 'session' | 'cookie'): void` - 设置默认存储类型
- `getDefaultStorage(): 'local' | 'session' | 'cookie'` - 获取默认存储类型
- `clearExpired(): number` - 清理所有过期的缓存

### LocalStorageCache 和 SessionStorageCache 类

- `set<T>(key: string, value: T, options?): boolean` - 设置缓存
- `get<T>(key: string): T | null` - 获取缓存
- `remove(key: string): boolean` - 删除缓存
- `clear(): boolean` - 清空缓存
- `has(key: string): boolean` - 检查是否存在某个key
- `keys(): string[]` - 获取所有key
- `size(): number` - 获取缓存数量
- `clearExpired(): number` - 清理过期缓存
- `isSupported(): boolean` - 检查浏览器是否支持该存储

### CookieCache 类

- `set<T>(key: string, value: T, options?): boolean` - 设置Cookie
- `get<T>(key: string, encrypted?: boolean): T | null` - 获取Cookie
- `remove(key: string, options?): boolean` - 删除Cookie
- `has(key: string): boolean` - 检查Cookie是否存在
- `keys(): string[]` - 获取所有Cookie的key
- `clear(options?): boolean` - 清空所有Cookie
- `size(): number` - 获取Cookie数量
- `getAll(): Record<string, any>` - 获取所有Cookie数据
- `setMultiple(data: Record<string, any>, options?): boolean` - 批量设置Cookie

## 配置选项

### CacheOptions

```typescript
interface CacheOptions {
  expires?: number // 过期时间（秒）
  encrypt?: boolean // 是否加密
}
```

### CookieOptions

```typescript
interface CookieOptions extends CacheOptions {
  path?: string // Cookie路径
  domain?: string // Cookie域
  secure?: boolean // 是否仅通过HTTPS发送
  sameSite?: 'strict' | 'lax' | 'none' // SameSite设置
}
```
