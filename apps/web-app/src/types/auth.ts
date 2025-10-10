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
