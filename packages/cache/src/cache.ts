import { localStorage, LocalStorageCache } from './localStorage'
import { sessionStorage, SessionStorageCache } from './sessionStorage'
import { cookie, CookieCache } from './cookie'
import type { CacheOptions, CookieOptions } from './types'

/**
 * 统一缓存管理类
 * 提供对localStorage、sessionStorage和cookie的统一访问接口
 */
class Cache {
  private defaultStorage: 'local' | 'session' | 'cookie'

  // 存储实例
  readonly local: LocalStorageCache
  readonly session: SessionStorageCache
  readonly cookie: CookieCache

  constructor(
    options: {
      prefix?: string
      defaultStorage?: 'local' | 'session' | 'cookie'
    } = {}
  ) {
    const { prefix = 'app_', defaultStorage = 'local' } = options

    this.defaultStorage = defaultStorage

    // 创建各存储实例
    this.local = new LocalStorageCache(prefix)
    this.session = new SessionStorageCache(prefix)
    this.cookie = new CookieCache(prefix)
  }

  /**
   * 设置缓存（使用默认存储）
   */
  set<T>(
    key: string,
    value: T,
    options?: CacheOptions & CookieOptions
  ): boolean {
    switch (this.defaultStorage) {
      case 'local':
        return this.local.set(key, value, options)
      case 'session':
        return this.session.set(key, value, options)
      case 'cookie':
        return this.cookie.set(key, value, options)
      default:
        return this.local.set(key, value, options)
    }
  }

  /**
   * 获取缓存（使用默认存储）
   */
  get<T>(key: string): T | null {
    switch (this.defaultStorage) {
      case 'local':
        return this.local.get<T>(key)
      case 'session':
        return this.session.get<T>(key)
      case 'cookie':
        return this.cookie.get<T>(key)
      default:
        return this.local.get<T>(key)
    }
  }

  /**
   * 删除缓存（使用默认存储）
   */
  remove(key: string): boolean {
    switch (this.defaultStorage) {
      case 'local':
        return this.local.remove(key)
      case 'session':
        return this.session.remove(key)
      case 'cookie':
        return this.cookie.remove(key)
      default:
        return this.local.remove(key)
    }
  }

  /**
   * 清空所有缓存（所有存储）
   */
  clearAll(): boolean {
    const results = [
      this.local.clear(),
      this.session.clear(),
      this.cookie.clear(),
    ]

    return results.every(result => result === true)
  }

  /**
   * 清空默认存储的缓存
   */
  clear(): boolean {
    switch (this.defaultStorage) {
      case 'local':
        return this.local.clear()
      case 'session':
        return this.session.clear()
      case 'cookie':
        return this.cookie.clear()
      default:
        return this.local.clear()
    }
  }

  /**
   * 检查是否存在某个key（在默认存储中）
   */
  has(key: string): boolean {
    switch (this.defaultStorage) {
      case 'local':
        return this.local.has(key)
      case 'session':
        return this.session.has(key)
      case 'cookie':
        return this.cookie.has(key)
      default:
        return this.local.has(key)
    }
  }

  /**
   * 获取所有key（在默认存储中）
   */
  keys(): string[] {
    switch (this.defaultStorage) {
      case 'local':
        return this.local.keys()
      case 'session':
        return this.session.keys()
      case 'cookie':
        return this.cookie.keys()
      default:
        return this.local.keys()
    }
  }

  /**
   * 获取缓存数量（在默认存储中）
   */
  size(): number {
    switch (this.defaultStorage) {
      case 'local':
        return this.local.size()
      case 'session':
        return this.session.size()
      case 'cookie':
        return this.cookie.size()
      default:
        return this.local.size()
    }
  }

  /**
   * 设置默认存储类型
   */
  setDefaultStorage(type: 'local' | 'session' | 'cookie'): void {
    this.defaultStorage = type
  }

  /**
   * 获取默认存储类型
   */
  getDefaultStorage(): 'local' | 'session' | 'cookie' {
    return this.defaultStorage
  }

  /**
   * 清理所有过期的缓存
   */
  clearExpired(): number {
    let count = 0

    if (this.local) {
      count += this.local.clearExpired()
    }

    if (this.session) {
      count += this.session.clearExpired()
    }

    // Cookie的过期由浏览器自动处理

    return count
  }
}

// 创建默认实例
export const cache = new Cache()

// 导出类，允许创建自定义实例
export { Cache }

// 导出各存储类型的默认实例
export { localStorage, sessionStorage, cookie }
