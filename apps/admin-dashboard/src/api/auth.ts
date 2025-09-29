import http from '@/utils/http'
import type {
  LoginParams,
  LoginResponse,
  ResetPasswordParams,
  ResetPasswordResponse,
} from '@/types/auth'

// 登录
export const login = (data: LoginParams): Promise<LoginResponse> => {
  return http.post('/common/admin_login', data)
}

// 重置密码
export const resetPassword = (
  data: ResetPasswordParams
): Promise<ResetPasswordResponse> => {
  return http.post('/admin/reset_password', data)
}
