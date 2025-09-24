import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/chat',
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
    },
  },
]

const router = createRouter({
  history: createWebHistory('/'),
  routes,
})

// 路由守卫
// router.beforeEach((to, _from, next) => {
//   const token = localStorage.getItem('token')
//
//   // 如果路由需要认证
//   if (to.meta.requiresAuth) {
//     if (!token) {
//       // 没有token，跳转到登录页
//       next('/login')
//       return
//     }
//   }
//
//   // 如果已登录用户访问登录页，跳转到聊天页
//   if (to.path === '/login' && token) {
//     next('/chat')
//     return
//   }
//
//   next()
// })

export default router
