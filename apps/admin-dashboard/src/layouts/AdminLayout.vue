<template>
  <div class="admin-layout">
    <!-- 顶部导航 -->
    <header class="admin-header">
      <div class="header-content">
        <h1 class="logo">大模型用户管理平台</h1>

        <!-- 用户信息和菜单 -->
        <div class="user-section">
          <el-dropdown placement="bottom-end" @command="handleCommand">
            <div class="user-info">
              <el-avatar :size="32" class="user-avatar">
                <el-icon><User /></el-icon>
              </el-avatar>
              <span class="username">{{ userInfo?.username || 'admin' }}</span>
              <el-icon class="dropdown-icon"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <!-- <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>
                  个人信息
                </el-dropdown-item> -->
                <el-dropdown-item command="resetPassword">
                  <el-icon><Lock /></el-icon>
                  重置密码
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </header>

    <div class="admin-body">
      <!-- 左侧导航 -->
      <aside class="admin-sidebar">
        <nav class="nav-menu">
          <router-link
            to="/users"
            :class="['nav-item', { active: route.name === 'Users' }]"
          >
            <el-icon><User /></el-icon>
            <span>用户管理</span>
          </router-link>
          <router-link
            to="/roles"
            :class="['nav-item', { active: route.name === 'Roles' }]"
          >
            <el-icon><UserFilled /></el-icon>
            <span>角色管理</span>
          </router-link>
          <router-link
            v-if="permissions.canViewAuditLog"
            to="/audit-logs"
            :class="['nav-item', { active: route.name === 'AuditLogs' }]"
          >
            <el-icon><Document /></el-icon>
            <span>审计日志</span>
          </router-link>
        </nav>
      </aside>

      <!-- 主要内容区域 -->
      <main class="admin-main">
        <router-view />
      </main>
    </div>

    <!-- 重置密码弹窗 -->
    <ResetPasswordDialog
      v-model="showResetPasswordDialog"
      @success="handleResetPasswordSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  User,
  UserFilled,
  Document,
  ArrowDown,
  Lock,
  SwitchButton,
} from '@element-plus/icons-vue'
import ResetPasswordDialog from '@/components/ResetPasswordDialog.vue'
import { usePermissions } from '@/composables/usePermissions'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 权限控制
const { permissions } = usePermissions()

// 使用真实的用户信息
const userInfo = computed(() => {
  return {
    username: userStore.username || '未知用户',
    roleName: userStore.roleName || '未知角色',
    roleId: userStore.roleId,
    nodeIds: userStore.nodeIds,
  }
})
const showResetPasswordDialog = ref(false)

const handleCommand = (command: string) => {
  switch (command) {
    case 'profile':
      ElMessage.info('个人信息功能开发中...')
      break
    case 'resetPassword':
      showResetPasswordDialog.value = true
      break
    case 'logout':
      handleLogout()
      break
  }
}

// 处理重置密码成功
const handleResetPasswordSuccess = () => {
  // 重置密码成功后，清除登录状态并跳转到登录页
  setTimeout(() => {
    handleLogout()
  }, 1500)
}

const handleLogout = () => {
  userStore.logout()
  ElMessage.success('已退出登录')
  router.push('/login')
}
</script>

<style scoped>
.admin-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.admin-header {
  height: 60px;
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
  z-index: 1000;
}

.header-content {
  height: 100%;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin: 0;
  line-height: 1;
  display: flex;
  align-items: center;
}

.user-section {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.user-info:hover {
  background-color: #f5f7fa;
}

.user-avatar {
  background-color: #409eff;
}

.username {
  color: #333;
  font-size: 14px;
  font-weight: 500;
}

.dropdown-icon {
  color: #909399;
  font-size: 12px;
  transition: transform 0.2s;
}

.admin-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.admin-sidebar {
  width: 200px;
  background: #f8f9fa;
  border-right: 1px solid #e8e8e8;
  overflow-y: auto;
}

.nav-menu {
  padding: 16px 0;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  color: #666;
  text-decoration: none;
  transition: all 0.2s;
  border: none;
  background: none;
  margin: 0 8px;
  border-radius: 4px;
}

.nav-item:hover {
  color: #409eff;
  background: #f0f9ff;
}

.nav-item.active {
  color: #409eff;
  background: #e6f7ff;
}

.nav-item .el-icon {
  margin-right: 8px;
  font-size: 16px;
}

.nav-item span {
  font-size: 14px;
}

.admin-main {
  flex: 1;
  overflow-y: auto;
  background: #fff;
  padding: 24px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .admin-sidebar {
    width: 200px;
  }

  .header-content {
    padding: 0 16px;
  }

  .logo {
    font-size: 18px;
  }
}

@media (max-width: 576px) {
  .admin-sidebar {
    position: fixed;
    left: -240px;
    top: 64px;
    height: calc(100vh - 64px);
    z-index: 999;
    transition: left 0.3s;
  }

  .admin-main {
    margin-left: 0;
  }
}
</style>
