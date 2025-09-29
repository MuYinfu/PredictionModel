/**
 * 认证相关类型定义
 */

// 登录参数
export interface LoginParams {
  username: string
  password: string
}

// 登录响应
export interface LoginResponse {
  token: string
}

// 重置密码参数
export interface ResetPasswordParams {
  old_password: string
  password: string
  password2: string
}

// 重置密码响应
export interface ResetPasswordResponse {
  message?: string
}
