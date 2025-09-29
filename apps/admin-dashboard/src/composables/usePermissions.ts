import { computed, onMounted } from 'vue'
import { usePermissionsStore } from '@/stores/permissions'
import { PERMISSION_NODES } from '@/constants/permissions'
import type { PermissionNode } from '@/constants/permissions'

/**
 * 权限检查组合式函数
 */
export function usePermissions() {
  const permissionsStore = usePermissionsStore()

  // 初始化权限数据（只在需要时调用，避免重复调用）
  onMounted(() => {
    if (!permissionsStore.userPermissions && !permissionsStore.loading) {
      permissionsStore.fetchUserPermissions()
    }
  })

  /**
   * 检查是否有指定权限
   */
  const hasPermission = (nodeId: PermissionNode): boolean => {
    return permissionsStore.hasPermissions(nodeId)
  }

  /**
   * 检查是否有任一权限
   */
  const hasAnyPermission = (nodeIds: PermissionNode[]): boolean => {
    return permissionsStore.hasPermissions(nodeIds)
  }

  // 常用权限检查的计算属性
  const permissions = computed(() => ({
    // 用户管理权限
    canCreateUser: hasPermission(PERMISSION_NODES.USER_MANAGEMENT.CREATE_USER),
    canEditUser: hasPermission(
      PERMISSION_NODES.USER_MANAGEMENT.DISABLE_ENABLE_USER
    ),
    canDeleteUser: hasPermission(PERMISSION_NODES.USER_MANAGEMENT.DELETE_USER),

    // 角色管理权限
    canCreateRole: hasPermission(PERMISSION_NODES.ROLE_MANAGEMENT.CREATE_ROLE),
    canEditRole: hasPermission(PERMISSION_NODES.ROLE_MANAGEMENT.EDIT_ROLE),
    canAssignPermission: hasPermission(
      PERMISSION_NODES.ROLE_MANAGEMENT.ASSIGN_PERMISSION
    ),

    // 审计日志权限
    canViewAuditLog: hasPermission(PERMISSION_NODES.AUDIT_LOG.VIEW_AUDIT_LOG),
  }))

  return {
    // 权限检查方法
    hasPermission,
    hasAnyPermission,

    // 常用权限
    permissions,
  }
}
