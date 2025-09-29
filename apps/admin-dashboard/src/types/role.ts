// 角色相关类型定义

export interface Role {
  id: number
  name: string
  created_time: number
  updated_time: number
  description?: string
  permissions?: string[]
}

export interface RoleListResponse {
  list: Role[]
  total?: number
  num?: number
}

export interface RoleListParams {
  page: number
  page_size: number
}

export interface AddRoleReq {
  name: string
  node_ids: number[]
}

export interface SaveRoleReq {
  id: number
  name: string
}

export interface UpdateRoleReq {
  id: number
  node_ids: number[]
}

export interface RoleDetailParams {
  id: number
}

export interface RoleDetailResponse {
  id: number
  name: string
  created_time: number
  updated_time: number
  description?: string
  node_ids: number[]
}
