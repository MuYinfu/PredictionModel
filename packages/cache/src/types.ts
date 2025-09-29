/**
 * 缓存配置选项
 */
export interface CacheOptions {
  /** 过期时间（毫秒），0表示永不过期 */
  expires?: number
  /** 是否加密存储 */
  encrypt?: boolean
  /** 自定义前缀 */
  prefix?: string
}

/**
 * 缓存数据结构
 */
export interface CacheData<T = any> {
  /** 实际数据 */
  value: T
  /** 创建时间戳 */
  timestamp: number
  /** 过期时间戳，0表示永不过期 */
  expires: number
}

/**
 * Cookie配置选项
 */
export interface CookieOptions {
  /** 过期时间（天数） */
  expires?: number
  /** 路径 */
  path?: string
  /** 域名 */
  domain?: string
  /** 是否安全传输 */
  secure?: boolean
  /** SameSite策略 */
  sameSite?: 'strict' | 'lax' | 'none'
  /** 是否HttpOnly */
  httpOnly?: boolean
  /** 是否加密存储 */
  encrypt?: boolean
}

/**
 * 存储接口
 */
export interface IStorage {
  set<T>(key: string, value: T, options?: CacheOptions): boolean
  get<T>(key: string): T | null
  remove(key: string): boolean
  clear(): boolean
  has(key: string): boolean
  keys(): string[]
  size(): number
}
