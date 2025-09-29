/**
 * 通用类型定义
 * 包含分页、搜索等通用参数类型
 */

// 基础分页参数
export interface PaginationParams {
  page?: number
  page_size?: number
}

// 搜索参数
export interface SearchParams {
  username?: string
  start_time?: number
  end_time?: number
}
