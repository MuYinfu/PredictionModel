import { createRouter, createWebHistory } from 'vue-router'
import { localStorage } from '@ai/cache'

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
  ],
})
console.log(router)
// 路由守卫
router.beforeEach((to, from, next) => {
  // 动态导入auth store以避免循环依赖
  const token = localStorage.get('token')
  const requiresAuth = to.meta.requiresAuth
  //   // 如果页面需要认证
  if (requiresAuth) {
    if (token) {
      // 已登录，允许访问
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
