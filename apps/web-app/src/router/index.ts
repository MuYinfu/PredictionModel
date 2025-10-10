import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { localStorage } from '@ai/cache'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/home',
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login/index.vue'),
    meta: {
      title: '登录',
    },
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('../views/Home/index.vue'),
    meta: {
      title: '首页',
      requiresAuth: true,
    },
  },
  {
    path: '/home/:sessionId/:modelId',
    name: 'HomeWithSession',
    component: () => import('../views/Home/index.vue'),
    meta: {
      title: '首页',
      requiresAuth: true,
    },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_APP_BASE_PATH || '/'),
  routes,
})

// 路由守卫
router.beforeEach((to, _from, next) => {
  const token = localStorage.get('token')

  // 如果访问的是登录页
  if (to.path === '/login') {
    // 如果已经有token，重定向到首页
    if (token) {
      next('/home')
    } else {
      // 没有token，允许访问登录页
      next()
    }
    return
  }

  // 访问其他页面，检查是否需要认证
  if (to.meta?.requiresAuth !== false) {
    // 需要认证但没有token，重定向到登录页
    if (!token) {
      next('/login')
      return
    }
  }

  // 有token或不需要认证，允许访问
  next()
})

export default router
