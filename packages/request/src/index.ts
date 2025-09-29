import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
  type AxiosResponse,
} from 'axios'

// 扩展 InternalAxiosRequestConfig 类型
declare module 'axios' {
  interface InternalAxiosRequestConfig {
    showLoading?: boolean
    ignoreAuth?: boolean
  }
}

// 响应数据基础接口
export interface ResponseData<T = unknown> {
  code: number
  message: string
  data: T
}

export type { AxiosResponse }
// 扩展配置接口，支持自定义回调
export interface RequestOptions extends AxiosRequestConfig {
  // 自定义认证处理函数
  getToken?: () => string | null
  // 自定义错误处理
  onResponseError?: (error: unknown) => Promise<unknown>
  // 请求开始时的回调（可用于显示loading）
  onRequestStart?: (config: InternalAxiosRequestConfig) => void
  // 请求结束时的回调（可用于隐藏loading）
  onRequestEnd?: (config: InternalAxiosRequestConfig) => void
  // 自定义token设置回调
  onSetToken?: (
    config: InternalAxiosRequestConfig,
    token: string | null
  ) => void
  // 响应成功时的回调
  onResponseSuccess?: <T>(
    response: AxiosResponse<ResponseData<T>>
  ) => T | undefined
}

class HttpRequest {
  private instance: AxiosInstance
  private customOptions: RequestOptions

  constructor(config: RequestOptions = {}) {
    // 分离自定义选项和axios配置
    const {
      getToken,
      onResponseError,
      onRequestStart,
      onRequestEnd,
      onSetToken,
      onResponseSuccess,
      ...axiosConfig
    } = config
    this.customOptions = {
      getToken,
      onResponseError,
      onRequestStart,
      onRequestEnd,
      onSetToken,
      onResponseSuccess,
    }
    this.instance = axios.create({
      // baseURL: import.meta.env.VITE_API_BASE_URL
      //   ? `${import.meta.env.VITE_API_BASE_URL}/api`
      //   : '/api',
      baseURL: '/admin',
      timeout: 10000,
      withCredentials: true, // 自动发送Cookie
      ...axiosConfig,
    })

    this.setupInterceptors()
  }

  private setupInterceptors() {
    // 请求拦截器
    this.instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        // 请求开始回调
        if (this.customOptions.onRequestStart) {
          this.customOptions.onRequestStart(config)
        }

        // 显示 loading（可选）
        if (config.showLoading) {
          // 这里可以触发全局 loading 状态
        }

        // 使用自定义getToken函数或默认方式
        const token = this.customOptions.getToken
          ? this.customOptions.getToken()
          : localStorage.getItem('token')

        // 自定义token设置或默认设置
        if (this.customOptions.onSetToken) {
          this.customOptions.onSetToken(config, token)
        } else if (token && !config.ignoreAuth) {
          config.headers.Authorization = `Bearer ${token}`
        }

        return config
      },
      error => {
        // 请求错误时也要调用结束回调
        if (this.customOptions.onRequestEnd) {
          this.customOptions.onRequestEnd(error.config)
        }
        return Promise.reject(error)
      }
    )

    // 响应拦截器
    this.instance.interceptors.response.use(
      <T>(response: AxiosResponse<ResponseData<T>>) => {
        // 请求结束回调
        if (this.customOptions.onRequestEnd) {
          this.customOptions.onRequestEnd(response.config)
        }

        // 响应成功回调
        if (this.customOptions.onResponseSuccess) {
          const result = this.customOptions.onResponseSuccess(response)
          if (result !== undefined) {
            return result
          }
        }

        // 默认响应处理
        const res = response.data
        if (res.code !== 200) {
          return Promise.reject(new Error(res.message || 'Error'))
        }
        return res.data
      },
      error => {
        // 请求结束回调
        if (this.customOptions.onRequestEnd) {
          this.customOptions.onRequestEnd(error.config)
        }

        // 使用自定义错误处理或默认处理
        if (this.customOptions.onResponseError) {
          return this.customOptions.onResponseError(error)
        }
        return Promise.reject(error)
      }
    )
  }

  get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.instance.get<T>(url, config) as Promise<T>
  }

  post<T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> {
    return this.instance.post<T>(url, data, config) as Promise<T>
  }

  put<T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> {
    return this.instance.put<T>(url, data, config) as Promise<T>
  }

  delete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.instance.delete<T>(url, config) as Promise<T>
  }

  patch<T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> {
    return this.instance.patch<T>(url, data, config) as Promise<T>
  }
}

// 工厂函数，支持创建多个实例
export function createRequest(config: RequestOptions = {}) {
  return new HttpRequest(config)
}

// 默认导出一个实例
const http = createRequest()
export default http
