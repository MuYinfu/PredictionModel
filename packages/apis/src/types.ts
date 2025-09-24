// API 响应类型
export interface ApiResponse<T = any> {
  data: T
  message?: string
  success: boolean
  code?: number
  timestamp?: number
}

// API 错误类型
export interface ApiError {
  message: string
  code?: number | string
  details?: any
}
