<template>
  <div class="sidebar" :class="{ collapsed: props.isCollapsed }">
    <!-- 展开状态下的完整视图 -->
    <div class="expanded-view">
      <!--头部-->
      <div class="top">
        <img
          src="../../../assets/image/logo.svg"
          alt=""
          class="logo"
          :class="{ hidden: props.isCollapsed }"
        />
        <div class="pickup" @click="handleToggle">
          <img src="../../../assets/image/z.png" alt="收起" />
        </div>
      </div>
      <!--内容-->
      <div class="middle">
        <div
          class="new"
          :class="{ collapsed: props.isCollapsed }"
          @click="handleNewChat"
        >
          <img src="../../../assets/image/xx.png" alt="" />
          <span>开启新对话</span>
        </div>

        <div class="content">
          <!-- 加载状态 -->
          <div v-if="chatStore.loading" class="loading">
            <div class="loading-text">加载中...</div>
          </div>

          <!-- 错误状态 -->
          <!-- <div v-else-if="chatStore.error" class="error">
            <div class="error-text">{{ chatStore.error }}</div>
            <button class="retry-btn" @click="loadSessions">重试</button>
          </div> -->

          <!-- 会话列表 -->
          <div v-else-if="chatStore.sessions.length > 0">
            <div
              v-for="session in chatStore.sessions"
              :key="session.id"
              class="content_item"
            >
              <div class="time">
                {{ chatStore.formatSessionTime(session.created_at) }}
              </div>
              <div class="list">
                <div
                  class="list_item"
                  :class="{ active: chatStore.currentSessionId === session.id }"
                  @mouseenter="handleItemMouseEnter(session.id)"
                  @mouseleave="handleItemMouseLeave"
                  @click="handleItemClick(session.id)"
                >
                  <el-tooltip
                    :content="session.title"
                    placement="top-end"
                    :disabled="!hoveredItem || hoveredItem !== session.id"
                    effect="light"
                  >
                    <div class="title">
                      {{ session.title }}
                    </div>
                  </el-tooltip>
                  <div
                    class="action"
                    @click.stop="handleActionClick(session.id, $event)"
                  >
                    <img src="../../../assets/image/sl.png" alt="" />
                    <!-- Action菜单 -->
                    <div
                      v-show="activeActionMenu === session.id"
                      class="action-menu"
                      @click.stop
                    >
                      <div
                        class="menu-item delete"
                        @click="handleDelete(session.id)"
                      >
                        <img src="../../../assets/image/tc.png" alt="" />
                        删除
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 空状态 -->
          <div v-else class="empty-state">
            <div class="empty-text">暂无历史对话</div>
            <div class="empty-hint">点击上方按钮开始新的对话</div>
          </div>
        </div>
      </div>
      <!--底部-->
      <div class="bottom">
        <div class="username">{{ userInfo.username }}</div>
        <div
          class="logout"
          @mouseenter="handleLogoutMouseEnter"
          @mouseleave="handleLogoutMouseLeave"
          @click.stop="handleLogoutClick"
        >
          <div class="logout-icon">
            <img src="../../../assets/image/sl.png" alt="" />
          </div>
          <!-- 退出登录菜单 -->
          <div v-if="isLogoutMenuOpen" class="logout-menu" @click.stop>
            <div class="menu-item" @click="handleLogout">
              <img src="../../../assets/image/tc.png" alt="" />
              退出登录
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useChatStore } from '@/stores/chat'
import { ElMessage } from 'element-plus'

const userStore = useUserStore()
const chatStore = useChatStore()
const router = useRouter()

// 使用真实的用户信息
const userInfo = computed(() => {
  return {
    username: userStore.username || '未知用户',
  }
})

// 定义 props
interface Props {
  isCollapsed: boolean
}

// 接收 props
const props = defineProps<Props>()

// 定义 emits
const emit = defineEmits<{
  'toggle-sidebar': []
}>()

// 悬浮状态管理
const isLogoutHovered = ref(false)
const isLogoutMenuOpen = ref(false)
const hoveredItem = ref<number | null>(null)
const activeActionMenu = ref<number | null>(null)

// 加载会话列表
const loadSessions = async () => {
  await chatStore.fetchSessions()
}

// 处理点击事件
const handleToggle = () => {
  emit('toggle-sidebar')
}

// 处理新会话
const handleNewChat = () => {
  console.log('开启新对话')
  // 先清空当前会话，再跳转到home页面
  chatStore.setCurrentSession(null)
  router.push('/home')
}

// 处理logout悬浮事件
const handleLogoutMouseEnter = () => {
  isLogoutHovered.value = true
}

const handleLogoutMouseLeave = () => {
  isLogoutHovered.value = false
  // 鼠标离开时关闭菜单
  isLogoutMenuOpen.value = false
}

// 处理logout点击事件
const handleLogoutClick = () => {
  isLogoutMenuOpen.value = !isLogoutMenuOpen.value
}

// 处理实际退出登录
const handleLogout = () => {
  console.log('退出登录')
  userStore.logout()
  ElMessage.success('已退出登录')
  router.push('/login')
  isLogoutMenuOpen.value = false
  // 这里可以添加实际的退出登录逻辑
}

// 处理列表项悬浮事件
const handleItemMouseEnter = (sessionId: number) => {
  hoveredItem.value = sessionId
}

const handleItemMouseLeave = () => {
  hoveredItem.value = null
  // 鼠标离开列表项时关闭菜单
  activeActionMenu.value = null
}

// 处理action点击事件
const handleActionClick = (sessionId: number, event: Event) => {
  event.stopPropagation()
  activeActionMenu.value =
    activeActionMenu.value === sessionId ? null : sessionId
}

// 处理列表项点击事件
const handleItemClick = (sessionId: number) => {
  console.log('点击会话:', sessionId)
  chatStore.setCurrentSession(sessionId)
  // 找到对应的会话，获取其关联的模型ID
  const session = chatStore.sessions.find(s => s.id === sessionId)
  const modelId = session?.model_id || chatStore.selectedModel?.id || 1

  // 如果会话有关联的模型，设置为选中的模型
  if (session?.model_id && chatStore.models.length > 0) {
    const model = chatStore.models.find(m => m.id === session.model_id)
    if (model) {
      chatStore.setSelectedModel(model)
    }
  }

  // 跳转到带会话ID和模型ID的路由
  router.push(`/home/${sessionId}/${modelId}`)
  // 不在这里关闭菜单，让全局监听器处理
}

const handleDelete = async (sessionId: number) => {
  console.log('删除会话:', sessionId)
  try {
    await chatStore.removeSession(sessionId)
    activeActionMenu.value = null
  } catch (error) {
    // 删除失败时，保持菜单打开状态，让用户可以重试
    console.error('删除会话失败:', error)
  }
}

// 全局点击监听器
const handleGlobalClick = (event: Event) => {
  const target = event.target as HTMLElement
  // 关闭action菜单
  if (!target.closest('.action-menu') && !target.closest('.action')) {
    activeActionMenu.value = null
  }
  // 关闭退出登录菜单
  if (!target.closest('.logout-menu') && !target.closest('.logout')) {
    isLogoutMenuOpen.value = false
  }
}

// 全局点击监听器
onMounted(() => {
  document.addEventListener('click', handleGlobalClick)
  // 加载会话列表
  loadSessions()
})

onUnmounted(() => {
  document.removeEventListener('click', handleGlobalClick)
})
</script>
<style lang="scss" scoped>
.sidebar {
  width: 260px;
  height: 100vh;
  background: #f9fafb;
  padding: 12px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: all 0.3s ease;
  overflow: hidden;

  &.collapsed {
    width: 0px;
    padding: 0;
  }

  // 收起状态下的简洁视图
  .collapsed-view {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20px 0;
    gap: 16px;

    .toggle-btn,
    .new-chat-btn {
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      border-radius: 8px;
      transition: all 0.2s ease;
      background: rgba(0, 0, 0, 0.05);

      &:hover {
        background: rgba(0, 0, 0, 0.1);
        transform: scale(1.05);
      }

      img {
        width: 20px;
        height: 20px;
      }
    }

    .new-chat-btn {
      background: #ffffff;
      box-shadow: 0px 0px 9px 1px rgba(153, 153, 153, 0.2);
      border: 1px solid #eeeeee;

      &:hover {
        background: #f8f9fa;
        box-shadow: 0px 0px 12px 2px rgba(153, 153, 153, 0.25);
      }

      img {
        width: 17px;
        height: 17px;
      }
    }
  }

  // 展开状态下的完整视图
  .expanded-view {
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;

    .top {
      margin-top: 5px;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .logo {
        width: 62px;
        transition: opacity 0.3s ease;

        &.hidden {
          opacity: 0;
          width: 0;
          overflow: hidden;
        }
      }

      .pickup {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
        transition: background-color 0.2s ease;
        cursor: pointer;

        &:hover {
          background: #f1f3f5;
        }

        img {
          width: 16px;
        }
      }
    }

    .middle {
      margin-top: 16px;
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0;
      transition: opacity 0.3s ease;

      &.hidden {
        opacity: 0;
        pointer-events: none;
      }

      .new {
        width: 230px;
        height: 42px;
        background: #ffffff;
        box-shadow: 0px 0px 9px 1px rgba(153, 153, 153, 0.2);
        border-radius: 20px;
        border: 1px solid #eeeeee;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        margin: 0 auto;
        opacity: 1;

        &.collapsed {
          opacity: 0;
        }

        img {
          width: 17px;
          margin-right: 8px;
        }
      }

      .content {
        flex: 1;
        overflow-y: auto;
        min-height: 0;
        padding-bottom: 16px;

        // 美化滚动条
        &::-webkit-scrollbar {
          width: 6px;
        }

        &::-webkit-scrollbar-track {
          background: transparent;
        }

        &::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 3px;

          &:hover {
            background: #9ca3af;
          }
        }

        .content_item {
          margin-top: 27px;
          .time {
            font-weight: 400;
            font-size: 12px;
            color: #999999;
            margin-bottom: 12px;
          }

          .list {
            .list_item {
              height: 40px;
              line-height: 40px;
              display: flex;
              align-items: center;
              justify-content: space-between;
              padding: 0px 10px;
              cursor: pointer;
              position: relative;

              .title {
                font-weight: 400;
                font-size: 14px;
                color: #111111;
                flex: 1;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                margin-right: 8px;
              }

              .action {
                width: 28px;
                height: 28px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                display: none;
                position: relative;

                &:hover {
                  background: #e4e7eb;
                }

                .action-menu {
                  position: absolute;
                  bottom: 100%;
                  right: 0;
                  background: white;
                  border: 1px solid #e4e7eb;
                  border-radius: 8px;
                  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                  z-index: 1000;
                  min-width: 120px;
                  margin-bottom: 4px;
                  animation: fadeInUp 0.2s ease-out;

                  .menu-item {
                    display: flex;
                    align-items: center;
                    padding: 0px 12px;
                    font-size: 14px;
                    color: #333;
                    cursor: pointer;
                    transition: background-color 0.2s;

                    &.delete {
                      color: #ff4d4f;
                    }

                    img {
                      width: 16px;
                      height: 16px;
                      margin-right: 8px;
                    }
                  }

                  // 小箭头
                  &::after {
                    content: '';
                    position: absolute;
                    top: 100%;
                    right: 12px;
                    width: 0;
                    height: 0;
                    border-left: 6px solid transparent;
                    border-right: 6px solid transparent;
                    border-top: 6px solid #ffffff;
                  }

                  &::before {
                    content: '';
                    position: absolute;
                    top: 100%;
                    right: 12px;
                    width: 0;
                    height: 0;
                    border-left: 6px solid transparent;
                    border-right: 6px solid transparent;
                    border-top: 6px solid #e4e7eb;
                    margin-top: 1px;
                  }
                }

                img {
                  width: 12px;
                }
              }

              &:hover {
                background: #f1f3f5;
                border-radius: 8px;

                .action {
                  display: flex;
                }
              }

              &.active {
                background: #f1f3f5;
                border-radius: 8px;

                .action {
                  display: flex;
                }
              }
            }
          }
        }
      }
    }

    .bottom {
      width: 236px;
      height: 40px;
      background: #f1f3f5;
      border-radius: 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 8px;
      transition: opacity 0.3s ease;

      &.hidden {
        opacity: 0;
        pointer-events: none;
      }

      .username {
        font-weight: 400;
        font-size: 14px;
        color: #001111;
      }

      .logout {
        position: relative;
        width: 28px;
        height: 28px;
        cursor: pointer;

        .logout-icon {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          transition: background-color 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;

          &:hover {
            background: #e4e7eb;
          }

          img {
            width: 12px;
          }
        }

        .logout-menu {
          position: absolute;
          bottom: 100%;
          right: 0;
          background: white;
          border: 1px solid #e4e7eb;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          z-index: 1000;
          min-width: 120px;
          padding: 4px 0;
          margin-bottom: 4px;

          .menu-item {
            display: flex;
            align-items: center;
            padding: 8px 12px;
            font-size: 14px;
            color: #333;
            cursor: pointer;
            transition: background-color 0.2s;

            &:hover {
              background: #f5f5f5;
            }

            img {
              width: 16px;
              height: 16px;
              margin-right: 8px;
            }
          }

          // 小箭头
          &::after {
            content: '';
            position: absolute;
            top: 100%;
            right: 12px;
            width: 0;
            height: 0;
            border-left: 6px solid transparent;
            border-right: 6px solid transparent;
            border-top: 6px solid #ffffff;
          }

          &::before {
            content: '';
            position: absolute;
            top: 100%;
            right: 12px;
            width: 0;
            height: 0;
            border-left: 6px solid transparent;
            border-right: 6px solid transparent;
            border-top: 6px solid #e4e7eb;
            margin-top: 1px;
          }
        }
      }

      @keyframes fadeInUp {
        from {
          opacity: 0;
          transform: translateY(4px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    }

    // 空状态样式
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      text-align: center;
      min-height: 200px;

      .empty-text {
        font-size: 16px;
        font-weight: 500;
        color: #374151;
        margin-bottom: 8px;
        line-height: 1.4;
      }

      .empty-hint {
        font-size: 14px;
        color: #9ca3af;
        line-height: 1.4;
      }
    }

    // 加载和错误状态样式
    .loading,
    .error {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
      text-align: center;

      .loading-text,
      .error-text {
        font-size: 14px;
        color: #6b7280;
        margin-bottom: 12px;
      }

      .retry-btn {
        padding: 6px 12px;
        background: #3b82f6;
        color: white;
        border: none;
        border-radius: 6px;
        font-size: 12px;
        cursor: pointer;
        transition: background-color 0.2s;

        &:hover {
          background: #2563eb;
        }
      }
    }
  }
}
</style>
