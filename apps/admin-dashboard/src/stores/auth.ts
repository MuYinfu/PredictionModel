import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface User {
  id: string
  username: string
  email?: string
  role: 'super_admin' | 'admin' | 'user'
  createdAt: string
  lastLoginAt?: string
  status: 'active' | 'inactive'
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('token'))

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const userInfo = computed(() => user.value)

  const login = async (credentials: { username: string; password: string }) => {
    try {
      // 模拟登录API调用
      const mockUser: User = {
        id: '1',
        username: credentials.username,
        email: `${credentials.username}@example.com`,
        role: 'admin',
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
        status: 'active',
      }

      const mockToken = 'mock-jwt-token-' + Date.now()

      user.value = mockUser
      token.value = mockToken
      localStorage.setItem('token', mockToken)
      localStorage.setItem('user', JSON.stringify(mockUser))

      return { success: true, user: mockUser }
    } catch (error) {
      return { success: false, error: '登录失败' }
    }
  }

  const register = async (userData: { username: string; password: string }) => {
    try {
      // 模拟注册API调用
      const newUser: User = {
        id: Date.now().toString(),
        username: userData.username,
        email: `${userData.username}@example.com`, // 自动生成邮箱
        role: 'user',
        createdAt: new Date().toISOString(),
        status: 'active',
      }

      return { success: true, user: newUser }
    } catch (error) {
      return { success: false, error: '注册失败' }
    }
  }

  const logout = () => {
    user.value = null
    token.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  const initAuth = () => {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')

    if (savedToken && savedUser) {
      try {
        token.value = savedToken
        user.value = JSON.parse(savedUser)
      } catch (error) {
        logout()
      }
    }
  }

  return {
    user,
    token,
    isAuthenticated,
    userInfo,
    login,
    register,
    logout,
    initAuth,
  }
})
