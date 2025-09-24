import type { ApiResponse, ApiError } from './types'
import { API_CONSTANTS } from './constants'

// HTTP 方法类型
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

// 请求配置接口
export interface RequestConfig {
  method?: HttpMethod
  headers?: Record<string, string>
  body?: any
  timeout?: number
  retries?: number
}

// 响应拦截器类型
export type ResponseInterceptor = (
  response: Response
) => Response | Promise<Response>

// 请求拦截器类型
export type RequestInterceptor = (
  config: RequestConfig
) => RequestConfig | Promise<RequestConfig>

// API 客户端类
export class ApiClient {
  private baseURL: string
  private defaultHeaders: Record<string, string>
  private timeout: number
  private retries: number
  private requestInterceptors: RequestInterceptor[] = []
  private responseInterceptors: ResponseInterceptor[] = []

  constructor(config?: {
    baseURL?: string
    headers?: Record<string, string>
    timeout?: number
    retries?: number
  }) {
    this.baseURL = config?.baseURL || API_CONSTANTS.BASE_URL
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      ...config?.headers,
    }
    this.timeout = config?.timeout || API_CONSTANTS.TIMEOUT
    this.retries = config?.retries || API_CONSTANTS.RETRY_COUNT
  }

  // 添加请求拦截器
  addRequestInterceptor(interceptor: RequestInterceptor): void {
    this.requestInterceptors.push(interceptor)
  }

  // 添加响应拦截器
  addResponseInterceptor(interceptor: ResponseInterceptor): void {
    this.responseInterceptors.push(interceptor)
  }

  // 设置认证token
  setAuthToken(token: string): void {
    this.defaultHeaders.Authorization = `Bearer ${token}`
  }

  // 移除认证token
  removeAuthToken(): void {
    delete this.defaultHeaders.Authorization
  }

  // 构建完整URL
  private buildURL(endpoint: string): string {
    if (endpoint.startsWith('http')) {
      return endpoint
    }
    return `${this.baseURL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`
  }

  // 应用请求拦截器
  private async applyRequestInterceptors(
    config: RequestConfig
  ): Promise<RequestConfig> {
    let finalConfig = config
    for (const interceptor of this.requestInterceptors) {
      finalConfig = await interceptor(finalConfig)
    }
    return finalConfig
  }

  // 应用响应拦截器
  private async applyResponseInterceptors(
    response: Response
  ): Promise<Response> {
    let finalResponse = response
    for (const interceptor of this.responseInterceptors) {
      finalResponse = await interceptor(finalResponse)
    }
    return finalResponse
  }

  // 执行请求
  private async executeRequest(
    endpoint: string,
    config: RequestConfig = {}
  ): Promise<ApiResponse> {
    const finalConfig = await this.applyRequestInterceptors({
      method: 'GET',
      headers: { ...this.defaultHeaders },
      timeout: this.timeout,
      retries: this.retries,
      ...config,
    })

    const url = this.buildURL(endpoint)
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), finalConfig.timeout)

    try {
      const response = await fetch(url, {
        method: finalConfig.method,
        headers: finalConfig.headers,
        body: finalConfig.body ? JSON.stringify(finalConfig.body) : undefined,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      const processedResponse = await this.applyResponseInterceptors(response)

      if (!processedResponse.ok) {
        throw new Error(
          `HTTP ${processedResponse.status}: ${processedResponse.statusText}`
        )
      }

      const data = await processedResponse.json()
      return {
        success: true,
        data,
        timestamp: new Date().toISOString(),
      }
    } catch (error) {
      clearTimeout(timeoutId)

      if (finalConfig.retries && finalConfig.retries > 0) {
        return this.executeRequest(endpoint, {
          ...finalConfig,
          retries: finalConfig.retries - 1,
        })
      }

      throw this.handleError(error)
    }
  }

  // 错误处理
  private handleError(error: any): ApiError {
    if (error.name === 'AbortError') {
      return {
        code: 'TIMEOUT',
        message: '请求超时',
      }
    }

    if (error.message?.includes('Failed to fetch')) {
      return {
        code: 'NETWORK_ERROR',
        message: '网络连接失败',
      }
    }

    return {
      code: 'UNKNOWN_ERROR',
      message: error.message || '未知错误',
    }
  }

  // GET 请求
  async get<T = any>(
    endpoint: string,
    config?: Omit<RequestConfig, 'method' | 'body'>
  ): Promise<ApiResponse<T>> {
    return this.executeRequest(endpoint, { ...config, method: 'GET' })
  }

  // POST 请求
  async post<T = any>(
    endpoint: string,
    data?: any,
    config?: Omit<RequestConfig, 'method'>
  ): Promise<ApiResponse<T>> {
    return this.executeRequest(endpoint, {
      ...config,
      method: 'POST',
      body: data,
    })
  }

  // PUT 请求
  async put<T = any>(
    endpoint: string,
    data?: any,
    config?: Omit<RequestConfig, 'method'>
  ): Promise<ApiResponse<T>> {
    return this.executeRequest(endpoint, {
      ...config,
      method: 'PUT',
      body: data,
    })
  }

  // DELETE 请求
  async delete<T = any>(
    endpoint: string,
    config?: Omit<RequestConfig, 'method' | 'body'>
  ): Promise<ApiResponse<T>> {
    return this.executeRequest(endpoint, { ...config, method: 'DELETE' })
  }

  // PATCH 请求
  async patch<T = any>(
    endpoint: string,
    data?: any,
    config?: Omit<RequestConfig, 'method'>
  ): Promise<ApiResponse<T>> {
    return this.executeRequest(endpoint, {
      ...config,
      method: 'PATCH',
      body: data,
    })
  }
}

// 创建默认API客户端实例
export const apiClient = new ApiClient()

// 便捷的API方法
export const api = {
  get: <T = any>(
    endpoint: string,
    config?: Omit<RequestConfig, 'method' | 'body'>
  ) => apiClient.get<T>(endpoint, config),

  post: <T = any>(
    endpoint: string,
    data?: any,
    config?: Omit<RequestConfig, 'method'>
  ) => apiClient.post<T>(endpoint, data, config),

  put: <T = any>(
    endpoint: string,
    data?: any,
    config?: Omit<RequestConfig, 'method'>
  ) => apiClient.put<T>(endpoint, data, config),

  delete: <T = any>(
    endpoint: string,
    config?: Omit<RequestConfig, 'method' | 'body'>
  ) => apiClient.delete<T>(endpoint, config),

  patch: <T = any>(
    endpoint: string,
    data?: any,
    config?: Omit<RequestConfig, 'method'>
  ) => apiClient.patch<T>(endpoint, data, config),
}

// 认证相关API
export const authApi = {
  // 登录
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', credentials),

  // 注册
  register: (userData: { email: string; password: string; username: string }) =>
    api.post('/auth/register', userData),

  // 登出
  logout: () => api.post('/auth/logout'),

  // 刷新token
  refreshToken: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),

  // 忘记密码
  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),

  // 重置密码
  resetPassword: (token: string, newPassword: string) =>
    api.post('/auth/reset-password', { token, newPassword }),
}

// 用户相关API
export const userApi = {
  // 获取当前用户信息
  getCurrentUser: () => api.get('/user/me'),

  // 更新用户信息
  updateProfile: (data: any) => api.put('/user/profile', data),

  // 更改密码
  changePassword: (data: { oldPassword: string; newPassword: string }) =>
    api.put('/user/password', data),

  // 上传头像
  uploadAvatar: (file: File) => {
    const formData = new FormData()
    formData.append('avatar', file)
    return api.post('/user/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

// 文件上传API
export const fileApi = {
  // 上传文件
  upload: (file: File, type?: string) => {
    const formData = new FormData()
    formData.append('file', file)
    if (type) formData.append('type', type)

    return api.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  // 删除文件
  delete: (fileId: string) => api.delete(`/files/${fileId}`),
}
