import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { localStorage } from '@ai/cache'
import { type UserInfo } from '@/types/auth.ts'
import { usePermissionsStore } from './permissions'

export const useUserStore = defineStore('user', () => {
  // 从缓存中获取初始值
  const getInitialUserInfo = (): UserInfo | null => {
    try {
      const savedUserInfo = localStorage.get('userInfo') as string
      if (savedUserInfo) {
        return JSON.parse(savedUserInfo)
      }
    } catch (error) {
      console.error('解析用户信息失败:', error)
      localStorage.remove('userInfo')
    }
    return null
  }

  const getInitialToken = (): string => {
    return (localStorage.get('token') as string) || ''
  }

  // 状态
  const userInfo = ref<UserInfo | null>(getInitialUserInfo())
  const token = ref<string>(getInitialToken())

  // 计算属性
  const isLoggedIn = computed(() => Boolean(token.value && userInfo.value))
  const username = computed(() => userInfo.value?.username || '')
  const roleName = computed(() => userInfo.value?.role_name || '')
  const roleId = computed(() => userInfo.value?.role_id || 0)
  const nodeIds = computed(() => userInfo.value?.node_ids || [])

  // 动作
  const setUserInfo = (info: UserInfo) => {
    userInfo.value = info
    localStorage.set('userInfo', JSON.stringify(info))
  }

  const setToken = (newToken: string) => {
    token.value = newToken
    localStorage.set('token', newToken)
  }

  const login = (loginData: {
    token: string
    username: string
    role_name: string
    role_id: number
    node_ids: number[]
  }) => {
    setToken(loginData.token)
    setUserInfo({
      username: loginData.username,
      role_name: loginData.role_name,
      role_id: loginData.role_id,
      node_ids: loginData.node_ids,
    })
  }

  const logout = () => {
    userInfo.value = null
    token.value = ''
    localStorage.remove('token')
    localStorage.remove('userInfo')

    // 清除权限数据
    try {
      const permissionsStore = usePermissionsStore()
      permissionsStore.clearPermissions()
    } catch {
      // 忽略权限store不存在的错误
    }
  }

  return {
    userInfo,
    token,
    isLoggedIn,
    username,
    roleName,
    roleId,
    nodeIds,
    setUserInfo,
    setToken,
    login,
    logout,
  }
})
