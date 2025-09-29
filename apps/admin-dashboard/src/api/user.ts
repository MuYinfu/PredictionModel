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
  GetUserPermissionsParams,
  GetUserPermissionsResponse,
} from '@/types/user'
import { localStorage } from '@ai/cache'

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

/**
 * 获取用户权限
 */
export function getUserPermissions(
  _params?: GetUserPermissionsParams
): Promise<GetUserPermissionsResponse> {
  // 从本地缓存获取用户权限信息
  try {
    const savedUserInfo = localStorage.get('userInfo')
    if (savedUserInfo) {
      const userInfo = JSON.parse(savedUserInfo as string)

      // 超级管理员（role_id为1）拥有全部权限（1-7）
      const nodeIds =
        userInfo.role_id === 1 ? [1, 2, 3, 4, 5, 6, 7] : userInfo.node_ids || []

      return Promise.resolve({
        user_id: userInfo.user_id || 1,
        role_id: userInfo.role_id || 1,
        role_name: userInfo.role_name || '管理员',
        node_ids: nodeIds,
      })
    }
  } catch (error) {
    console.error('获取本地用户权限信息失败:', error)
  }

  // 如果本地缓存中没有权限信息，返回空权限
  return Promise.resolve({
    user_id: 1,
    role_id: 1,
    role_name: '游客',
    node_ids: [],
  })
}
