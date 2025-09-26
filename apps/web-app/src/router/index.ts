import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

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
]

const router = createRouter({
  history: createWebHistory('/'),
  routes,
})

// 简易路由守卫
// router.beforeEach((to, _from, next) => {
//   const token = localStorage.getItem('token')
//
//   if (to.meta?.requiresAuth && !token) {
//     next('/login')
//     return
//   }
//
//   if (to.path === '/login' && token) {
//     next('/home')
//     return
//   }
//
//   next()
// })

export default router
