import http from '@/utils/http'
import type {
  LoginParams,
  LoginResponse,
  ResetPasswordParams,
  ResetPasswordResponse,
  RegisterParams,
  RegisterResponse,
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

// 用户注册
export const register = (data: RegisterParams): Promise<RegisterResponse> => {
  return http.post('/common/admin_reg', data)
}
