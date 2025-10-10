import http from '@/utils/http'
import type { LoginParams, LoginResponse } from '@/types/auth'

// 登录
export const login = (data: LoginParams): Promise<LoginResponse> => {
  return http.post('/common/user_login', data)
}
