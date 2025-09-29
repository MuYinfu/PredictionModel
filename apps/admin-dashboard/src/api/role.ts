import http from '@/utils/http'
import type {
  RoleListResponse,
  RoleListParams,
  SaveRoleReq,
  AddRoleReq,
  UpdateRoleReq,
  RoleDetailParams,
  RoleDetailResponse,
} from '@/types/role'

/**
 * 角色详情
 */
export function role(data: { id: number }) {
  return http.post('/admin/role', data)
}

/**
 * 角色新增
 */
export function roleAdd(data: AddRoleReq): Promise<null> {
  return http.post('/admin/role/add', data)
}

/**
 * 角色保存
 */
export function roleSave(data: SaveRoleReq): Promise<null> {
  return http.post('/admin/role/save', data)
}

/**
 * 角色列表
 */
export function roleList(params?: RoleListParams): Promise<RoleListResponse> {
  return http.get('/admin/role/list', { params })
}

/**
 * 角色更新
 */
export function roleUpdate(data: UpdateRoleReq): Promise<null> {
  return http.post('/admin/role/update', data)
}

/**
 * 获取角色详情（包含权限节点）
 */
export function getRoleDetail(
  params: RoleDetailParams
): Promise<RoleDetailResponse> {
  return http.get('/admin/role', { params })
}
