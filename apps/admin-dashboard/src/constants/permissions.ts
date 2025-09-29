/**
 * 权限节点常量定义
 */

// 权限节点ID常量（与角色新建页面的7个权限保持一致）
export const PERMISSION_NODES = {
  // 用户管理权限（3个）
  USER_MANAGEMENT: {
    CREATE_USER: 1, // 创建用户
    DISABLE_ENABLE_USER: 2, // 禁用/启用用户
    DELETE_USER: 3, // 删除用户
  },

  // 角色管理权限（3个）
  ROLE_MANAGEMENT: {
    CREATE_ROLE: 4, // 创建角色
    ASSIGN_PERMISSION: 5, // 分配权限
    EDIT_ROLE: 6, // 编辑角色
  },

  // 审计日志权限（1个）
  AUDIT_LOG: {
    VIEW_AUDIT_LOG: 7, // 查看日志
  },
} as const

// 权限节点名称映射（只包含7个实际权限）
export const PERMISSION_NAMES = {
  [PERMISSION_NODES.USER_MANAGEMENT.CREATE_USER]: '创建用户',
  [PERMISSION_NODES.USER_MANAGEMENT.DISABLE_ENABLE_USER]: '禁用/启用',
  [PERMISSION_NODES.USER_MANAGEMENT.DELETE_USER]: '删除',
  [PERMISSION_NODES.ROLE_MANAGEMENT.CREATE_ROLE]: '创建角色',
  [PERMISSION_NODES.ROLE_MANAGEMENT.ASSIGN_PERMISSION]: '分配权限',
  [PERMISSION_NODES.ROLE_MANAGEMENT.EDIT_ROLE]: '编辑',
  [PERMISSION_NODES.AUDIT_LOG.VIEW_AUDIT_LOG]: '查看日志',
} as const

// 页面访问权限映射（基于实际权限）
export const PAGE_PERMISSIONS = {
  '/admin/users': [PERMISSION_NODES.USER_MANAGEMENT.CREATE_USER],
  '/admin/roles': [PERMISSION_NODES.ROLE_MANAGEMENT.CREATE_ROLE],
  '/admin/audit-logs': [PERMISSION_NODES.AUDIT_LOG.VIEW_AUDIT_LOG],
} as const

// 权限分组（用于角色管理页面，与新建角色的7个权限完全一致）
export const PERMISSION_GROUPS = {
  USER_MANAGEMENT: {
    title: '用户管理',
    permissions: [
      {
        id: PERMISSION_NODES.USER_MANAGEMENT.CREATE_USER,
        name: '创建用户',
      },
      {
        id: PERMISSION_NODES.USER_MANAGEMENT.DISABLE_ENABLE_USER,
        name: '禁用/启用',
      },
      {
        id: PERMISSION_NODES.USER_MANAGEMENT.DELETE_USER,
        name: '删除',
      },
    ],
  },
  ROLE_MANAGEMENT: {
    title: '角色管理',
    permissions: [
      {
        id: PERMISSION_NODES.ROLE_MANAGEMENT.CREATE_ROLE,
        name: '创建角色',
      },
      {
        id: PERMISSION_NODES.ROLE_MANAGEMENT.ASSIGN_PERMISSION,
        name: '分配权限',
      },
      {
        id: PERMISSION_NODES.ROLE_MANAGEMENT.EDIT_ROLE,
        name: '编辑',
      },
    ],
  },
  AUDIT_LOG: {
    title: '审计日志',
    permissions: [
      {
        id: PERMISSION_NODES.AUDIT_LOG.VIEW_AUDIT_LOG,
        name: '查看日志',
      },
    ],
  },
} as const

// 权限节点类型
export type PermissionNode = number
