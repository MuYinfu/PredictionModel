import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getUserPermissions } from '@/api/user'
import type { GetUserPermissionsResponse } from '@/types/user'
import { useUserStore } from './user'

export const usePermissionsStore = defineStore('permissions', () => {
  // 状态
  const userPermissions = ref<GetUserPermissionsResponse | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 计算属性 - 优先使用用户store中的权限信息
  const hasPermissions = computed(() => {
    return (nodeIds: number | number[]): boolean => {
      const userStore = useUserStore()

      // 超级管理员（role_id为1）拥有全部权限
      if (userStore.roleId === 1) {
        return true
      }

      // 优先使用用户store中的node_ids（来自登录接口）
      let userNodeIds: number[] = []
      if (userStore.nodeIds && userStore.nodeIds.length > 0) {
        userNodeIds = userStore.nodeIds
      } else if (userPermissions.value?.node_ids) {
        // 如果用户store中没有权限信息，则使用权限store中的数据
        userNodeIds = userPermissions.value.node_ids
      } else {
        return false
      }

      const targetNodeIds = Array.isArray(nodeIds) ? nodeIds : [nodeIds]
      return targetNodeIds.some(nodeId => userNodeIds.includes(nodeId))
    }
  })

  // 获取当前用户的权限节点ID列表
  const currentUserNodeIds = computed(() => {
    const userStore = useUserStore()

    // 超级管理员（role_id为1）拥有全部权限（1-7）
    if (userStore.roleId === 1) {
      return [1, 2, 3, 4, 5, 6, 7]
    }

    return userStore.nodeIds || userPermissions.value?.node_ids || []
  })

  // 动作
  const fetchUserPermissions = async (userId?: number) => {
    loading.value = true
    error.value = null

    try {
      const response = await getUserPermissions(
        userId ? { user_id: userId } : undefined
      )
      userPermissions.value = response
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取用户权限失败'
      console.error('获取用户权限失败:', err)
    } finally {
      loading.value = false
    }
  }

  // 清除权限数据（用户登出时调用）
  const clearPermissions = () => {
    userPermissions.value = null
    error.value = null
  }

  return {
    // 状态
    userPermissions,
    loading,
    error,

    // 计算属性
    hasPermissions,
    currentUserNodeIds,

    // 动作
    fetchUserPermissions,
    clearPermissions,
  }
})
