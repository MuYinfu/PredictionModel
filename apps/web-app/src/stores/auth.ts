import { defineStore } from 'pinia'

interface AuthUser {
  id: string
  username: string
}

interface LoginPayload {
  username: string
  password: string
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as AuthUser | null,
    token:
      (typeof localStorage !== 'undefined' && localStorage.getItem('token')) ||
      null,
    initializing: false,
  }),

  getters: {
    isAuthenticated: state => Boolean(state.token && state.user),
  },

  actions: {
    initAuth() {
      this.initializing = true
      try {
        const savedToken = localStorage.getItem('token')
        const savedUser = localStorage.getItem('user')
        if (savedToken && savedUser) {
          this.token = savedToken
          this.user = JSON.parse(savedUser) as AuthUser
        }
      } catch (_e) {
        console.log(_e)
        this.logout()
      } finally {
        this.initializing = false
      }
    },

    async login(payload: LoginPayload) {
      // 这里先做本地模拟，后续可替换为真实 API
      if (!payload.username || !payload.password) {
        return { success: false, error: '请输入用户名与密码' }
      }

      const mockUser: AuthUser = {
        id: Date.now().toString(),
        username: payload.username,
      }
      const mockToken = 'jwt-' + Date.now()

      this.user = mockUser
      this.token = mockToken
      localStorage.setItem('token', mockToken)
      localStorage.setItem('user', JSON.stringify(mockUser))

      return { success: true }
    },

    logout() {
      this.user = null
      this.token = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },
  },
})
