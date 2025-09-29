import { createRouter, createWebHistory } from 'vue-router'
import { localStorage } from '@ai/cache'
import { usePermissionsStore } from '@/stores/permissions'
import { PAGE_PERMISSIONS } from '@/constants/permissions'

const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_APP_BASE_PATH || '/'),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/Login/index.vue'),
      meta: {
        title: '登录',
        requiresAuth: false,
      },
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('../views/Register/index.vue'),
      meta: {
        title: '注册',
        requiresAuth: false,
      },
    },
    {
      path: '/',
      component: () => import('../layouts/AdminLayout.vue'),
      redirect: '/users',
      meta: {
        requiresAuth: true,
      },
      children: [
        {
          path: '/users',
          name: 'Users',
          component: () => import('../views/Users/index.vue'),
          meta: {
            title: '用户管理',
            requiresAuth: true,
          },
        },
        {
          path: '/roles',
          name: 'Roles',
          component: () => import('../views/Roles/index.vue'),
          meta: {
            title: '角色管理',
            requiresAuth: true,
          },
        },
        {
          path: '/audit-logs',
          name: 'AuditLogs',
          component: () => import('../views/AuditLogs/index.vue'),
          meta: {
            title: '审计日志',
            requiresAuth: true,
          },
        },
      ],
    },
    // 捕获所有不匹配的路由，重定向到首页
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      redirect: '/',
    },
  ],
})
console.log(router)
// 路由守卫
router.beforeEach(async (to, from, next) => {
  // 动态导入auth store以避免循环依赖
  const token = localStorage.get('token')
  const requiresAuth = to.meta.requiresAuth

  // 如果页面需要认证
  if (requiresAuth) {
    if (token) {
      // 已登录，检查页面权限
      const permissionsStore = usePermissionsStore()

      // 确保权限数据已加载（避免重复调用）
      if (!permissionsStore.userPermissions && !permissionsStore.loading) {
        try {
          await permissionsStore.fetchUserPermissions()
        } catch (error) {
          console.error('获取用户权限失败:', error)
          // 清除无效token
          localStorage.remove('token')
          next('/login')
          return
        }
      }

      // 等待权限加载完成
      if (permissionsStore.loading) {
        // 如果正在加载，等待一下再检查
        setTimeout(() => {
          next()
        }, 100)
        return
      }

      // 检查页面权限
      const requiredPermissions =
        PAGE_PERMISSIONS[to.path as keyof typeof PAGE_PERMISSIONS]
      if (requiredPermissions && permissionsStore.userPermissions) {
        const hasPermission = requiredPermissions.some(permission =>
          permissionsStore.userPermissions?.node_ids?.includes(permission)
        )

        if (!hasPermission) {
          console.warn(`用户没有访问 ${to.path} 的权限`)
          // 没有权限，重定向到首页
          next('/')
          return
        }
      }

      next()
    } else {
      // 未登录，重定向到登录页
      next('/login')
    }
  } else {
    // 不需要认证的页面
    if (token && (to.path === '/login' || to.path === '/register')) {
      // 已登录用户访问登录/注册页，重定向到首页
      next('/')
    } else {
      next()
    }
  }
})

export default router
