// 审计日志相关类型定义

export interface AuditLog {
  id: number
  user_id: number
  user_name: string
  type: string
  object_id: number
  result: string
  ip: string
  ua: string
  desc: string
  time: number
  created_time: number
  updated_time: number
  path: string
}

export interface AuditLogListResponse {
  list: AuditLog[]
}

export interface AuditLogQueryParams {
  username?: string
  start_time?: number
  end_time?: number
  page?: number
  page_size?: number
}
