import type { CacheOptions, CacheData, IStorage } from './types'

/**
 * SessionStorage 缓存工具类
 */
class SessionStorageCache implements IStorage {
  private prefix: string
  private defaultOptions: CacheOptions

  constructor(prefix = 'app_', defaultOptions: CacheOptions = {}) {
    this.prefix = prefix
    this.defaultOptions = {
      expires: 0, // 默认永不过期
      encrypt: false,
      ...defaultOptions,
    }
  }

  /**
   * 检查浏览器是否支持sessionStorage
   */
  isSupported(): boolean {
    try {
      window.sessionStorage.setItem('__test__', 'test')
      window.sessionStorage.removeItem('__test__')
      return true
    } catch {
      return false
    }
  }

  /**
   * 生成完整的key
   */
  private getKey(key: string): string {
    return `${this.prefix}${key}`
  }

  /**
   * 简单的加密函数（Base64编码）
   */
  private encrypt(data: string): string {
    try {
      return btoa(encodeURIComponent(data))
    } catch {
      return data
    }
  }

  /**
   * 简单的解密函数（Base64解码）
   */
  private decrypt(data: string): string {
    try {
      return decodeURIComponent(atob(data))
    } catch {
      return data
    }
  }

  /**
   * 检查数据是否过期
   */
  private isExpired(cacheData: CacheData): boolean {
    if (cacheData.expires === 0) return false
    return Date.now() > cacheData.expires
  }

  /**
   * 设置缓存
   */
  set<T>(key: string, value: T, options?: CacheOptions): boolean {
    if (!this.isSupported()) {
      console.warn('sessionStorage is not supported')
      return false
    }

    try {
      const opts = { ...this.defaultOptions, ...options }
      const now = Date.now()
      const expires = opts.expires ? now + opts.expires : 0

      const cacheData: CacheData<T> = {
        value,
        timestamp: now,
        expires,
      }

      let dataStr = JSON.stringify(cacheData)
      if (opts.encrypt) {
        dataStr = this.encrypt(dataStr)
      }

      window.sessionStorage.setItem(this.getKey(key), dataStr)
      return true
    } catch (error) {
      console.error('Failed to set sessionStorage:', error)
      return false
    }
  }

  /**
   * 获取缓存
   */
  get<T>(key: string): T | null {
    if (!this.isSupported()) {
      console.warn('sessionStorage is not supported')
      return null
    }

    try {
      let dataStr = window.sessionStorage.getItem(this.getKey(key))
      if (!dataStr) return null

      // 尝试解密
      if (this.defaultOptions.encrypt) {
        dataStr = this.decrypt(dataStr)
      }

      const cacheData: CacheData<T> = JSON.parse(dataStr)

      // 检查是否过期
      if (this.isExpired(cacheData)) {
        this.remove(key)
        return null
      }

      return cacheData.value
    } catch (error) {
      console.error('Failed to get sessionStorage:', error)
      // 如果解析失败，删除该项
      this.remove(key)
      return null
    }
  }

  /**
   * 删除缓存
   */
  remove(key: string): boolean {
    if (!this.isSupported()) {
      console.warn('sessionStorage is not supported')
      return false
    }

    try {
      window.sessionStorage.removeItem(this.getKey(key))
      return true
    } catch (error) {
      console.error('Failed to remove sessionStorage:', error)
      return false
    }
  }

  /**
   * 清空所有缓存（仅清空当前前缀的）
   */
  clear(): boolean {
    if (!this.isSupported()) {
      console.warn('sessionStorage is not supported')
      return false
    }

    try {
      const keys = this.keys()
      keys.forEach(key => {
        window.sessionStorage.removeItem(this.getKey(key))
      })
      return true
    } catch (error) {
      console.error('Failed to clear sessionStorage:', error)
      return false
    }
  }

  /**
   * 检查是否存在某个key
   */
  has(key: string): boolean {
    return this.get(key) !== null
  }

  /**
   * 获取所有key（仅当前前缀的）
   */
  keys(): string[] {
    if (!this.isSupported()) {
      console.warn('sessionStorage is not supported')
      return []
    }

    const keys: string[] = []
    const prefixLength = this.prefix.length

    for (let i = 0; i < window.sessionStorage.length; i++) {
      const key = window.sessionStorage.key(i)
      if (key && key.startsWith(this.prefix)) {
        keys.push(key.substring(prefixLength))
      }
    }

    return keys
  }

  /**
   * 获取缓存数量
   */
  size(): number {
    return this.keys().length
  }

  /**
   * 清理过期的缓存
   */
  clearExpired(): number {
    if (!this.isSupported()) {
      console.warn('sessionStorage is not supported')
      return 0
    }

    let count = 0
    const keys = this.keys()

    keys.forEach(key => {
      try {
        let dataStr = window.sessionStorage.getItem(this.getKey(key))
        if (!dataStr) return

        if (this.defaultOptions.encrypt) {
          dataStr = this.decrypt(dataStr)
        }

        const cacheData: CacheData = JSON.parse(dataStr)
        if (this.isExpired(cacheData)) {
          this.remove(key)
          count++
        }
      } catch {
        // 如果解析失败，也删除该项
        this.remove(key)
        count++
      }
    })

    return count
  }
}

// 创建默认实例
export const sessionStorage = new SessionStorageCache()

// 导出类，允许创建自定义实例
export { SessionStorageCache }
