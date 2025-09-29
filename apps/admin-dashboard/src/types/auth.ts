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
  username: string
  role_name: string
  role_id: number
  node_ids: number[]
}

// 用户信息接口
export interface UserInfo {
  username: string
  role_name: string
  role_id: number
  node_ids: number[]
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

// 用户注册参数
export interface RegisterParams {
  username: string
  password: string
  password2: string
}

// 用户注册响应
export interface RegisterResponse {
  message?: string
}
