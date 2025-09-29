import http from '@/utils/http'
import type {
  UserItem,
  UserListParams,
  UserListData,
  CreateUserParams,
  UpdateUserParams,
  DeleteUserParams,
  ResetPasswordParams,
  UserBanParams,
} from '@/types/user'

/**
 * 用户详情
 */
export function user(data: { id: number }): Promise<UserItem> {
  return http.post('/admin/user', data)
}

/**
 * 新增用户
 */
export function userAdd(data: CreateUserParams): Promise<null> {
  return http.post('/admin/user/add', data)
}

/**
 * 用户保存
 */
export function userSave(data: UpdateUserParams): Promise<null> {
  return http.post('/admin/user/save', data)
}

/**
 * 用户删除
 */
export function userDelete(data: DeleteUserParams): Promise<null> {
  return http.post('/admin/user/delete', data)
}

/**
 * 用户禁用/启用
 */
export function userBan(data: UserBanParams): Promise<null> {
  return http.post('/admin/user/ban', data)
}

/**
 * 用户重置密码
 */
export function userReset(data: ResetPasswordParams): Promise<null> {
  return http.post('/admin/user/reset', data)
}

/**
 * 用户列表
 */
export function userList(params: UserListParams): Promise<UserListData> {
  return http.get('/admin/user/list', { params })
}
