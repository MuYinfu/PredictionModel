import Cookies from 'js-cookie'
import type { CookieOptions } from './types'

/**
 * Cookie 缓存工具类
 */
class CookieCache {
  private prefix: string
  private defaultOptions: CookieOptions

  constructor(prefix = 'app_', defaultOptions: CookieOptions = {}) {
    this.prefix = prefix
    this.defaultOptions = {
      path: '/',
      expires: 7, // 默认7天
      ...defaultOptions,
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
   * 设置Cookie
   */
  set<T>(key: string, value: T, options?: CookieOptions): boolean {
    try {
      const opts = { ...this.defaultOptions, ...options }
      let dataStr = JSON.stringify(value)

      // 如果需要加密
      if (options?.encrypt) {
        dataStr = this.encrypt(dataStr)
      }

      // 转换选项格式
      const cookieOptions: Cookies.CookieAttributes = {
        expires: opts.expires,
        path: opts.path,
        domain: opts.domain,
        secure: opts.secure,
        sameSite: opts.sameSite,
      }

      Cookies.set(this.getKey(key), dataStr, cookieOptions)
      return true
    } catch (error) {
      console.error('Failed to set cookie:', error)
      return false
    }
  }

  /**
   * 获取Cookie
   */
  get<T>(key: string, encrypted = false): T | null {
    try {
      let dataStr = Cookies.get(this.getKey(key))
      if (!dataStr) return null

      // 如果数据是加密的
      if (encrypted) {
        dataStr = this.decrypt(dataStr)
      }

      return JSON.parse(dataStr) as T
    } catch (error) {
      console.error('Failed to get cookie:', error)
      return null
    }
  }

  /**
   * 删除Cookie
   */
  remove(
    key: string,
    options?: Pick<CookieOptions, 'path' | 'domain'>
  ): boolean {
    try {
      const cookieOptions: Cookies.CookieAttributes = {
        path: options?.path || this.defaultOptions.path,
        domain: options?.domain || this.defaultOptions.domain,
      }

      Cookies.remove(this.getKey(key), cookieOptions)
      return true
    } catch (error) {
      console.error('Failed to remove cookie:', error)
      return false
    }
  }

  /**
   * 检查Cookie是否存在
   */
  has(key: string): boolean {
    return Cookies.get(this.getKey(key)) !== undefined
  }

  /**
   * 获取所有Cookie的key（仅当前前缀的）
   */
  keys(): string[] {
    const allCookies = Cookies.get()
    const keys: string[] = []
    const prefixLength = this.prefix.length

    Object.keys(allCookies).forEach(key => {
      if (key.startsWith(this.prefix)) {
        keys.push(key.substring(prefixLength))
      }
    })

    return keys
  }

  /**
   * 清空所有Cookie（仅当前前缀的）
   */
  clear(options?: Pick<CookieOptions, 'path' | 'domain'>): boolean {
    try {
      const keys = this.keys()
      keys.forEach(key => {
        this.remove(key, options)
      })
      return true
    } catch (error) {
      console.error('Failed to clear cookies:', error)
      return false
    }
  }

  /**
   * 获取Cookie数量
   */
  size(): number {
    return this.keys().length
  }

  /**
   * 获取所有Cookie数据
   */
  getAll(): Record<string, unknown> {
    const result: Record<string, unknown> = {}
    const keys = this.keys()

    keys.forEach(key => {
      const value = this.get(key)
      if (value !== null) {
        result[key] = value
      }
    })

    return result
  }

  /**
   * 批量设置Cookie
   */
  setMultiple(data: Record<string, unknown>, options?: CookieOptions): boolean {
    try {
      Object.entries(data).forEach(([key, value]) => {
        this.set(key, value, options)
      })
      return true
    } catch (error) {
      console.error('Failed to set multiple cookies:', error)
      return false
    }
  }
}

// 创建默认实例
export const cookie = new CookieCache()

// 导出类，允许创建自定义实例
export { CookieCache }
