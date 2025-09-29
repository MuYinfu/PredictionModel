/**
 * 用户相关类型定义
 */

import type { PaginationParams, SearchParams } from './common'

// 用户数据结构（直接使用后端字段）
export interface UserItem {
  id: number
  username: string
  password: string
  role_id: number
  status: number
  is_delete: number
  created_time: number
  updated_time: number
  role_name: string
}

// 用户列表请求参数
export interface UserListParams extends PaginationParams, SearchParams {}

// 用户列表响应数据
export interface UserListData {
  num: number
  list: UserItem[]
}

// 创建用户参数
export interface CreateUserParams {
  role_id: number
  username: string
  password: string
  password2: string
}

// 更新用户参数
export interface UpdateUserParams {
  id: number
  username?: string
  role_id?: number
}

// 删除用户参数
export interface DeleteUserParams {
  id: number
}

// 重置密码参数
export interface ResetPasswordParams {
  id: number
  password: string
  password2: string
}

// 用户禁用/启用参数
export interface UserBanParams {
  id: number
  status: number
}
