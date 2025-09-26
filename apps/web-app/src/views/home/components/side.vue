<template>
  <div class="sidebar" :class="{ collapsed: props.isCollapsed }">
    <!-- 收起状态下的简洁视图 -->
    <!-- <div v-if="props.isCollapsed" class="collapsed-view">
      <el-tooltip content="点击展开侧边栏" placement="right" effect="dark">
        <div class="toggle-btn" @click="handleToggle">
          <img src="../../../assets/image/z.png" alt="展开" />
        </div>
      </el-tooltip>

      <el-tooltip content="开启新对话" placement="right" effect="dark">
        <div class="new-chat-btn" @click="handleNewChat">
          <img src="../../../assets/image/xx.png" alt="新对话" />
        </div>
      </el-tooltip>
    </div> -->

    <!-- 展开状态下的完整视图 -->
    <div class="expanded-view">
      <!--头部-->
      <div class="top">
        <img src="../../../assets/image/logo.svg" alt="" class="logo" />
        <el-tooltip content="点击收起侧边栏" placement="left" effect="dark">
          <div class="pickup" @click="handleToggle">
            <img src="../../../assets/image/z.png" alt="收起" />
          </div>
        </el-tooltip>
      </div>
      <!--内容-->
      <div class="middle">
        <div class="new">
          <img src="../../../assets/image/xx.png" alt="" />
          <span>开启新对话</span>
        </div>
        <div class="content">
          <div v-for="item in 5" :key="item" class="content_item">
            <div class="time">2025-07</div>
            <div class="list">
              <div
                class="list_item"
                @mouseenter="handleItemMouseEnter(item)"
                @mouseleave="handleItemMouseLeave"
                @click="handleItemClick(item)"
              >
                <el-tooltip
                  :content="'User Tests Assistant with Numbers and Calculations'"
                  placement="top-end"
                  :disabled="!hoveredItem || hoveredItem !== item"
                  effect="light"
                >
                  <div class="title">
                    User Tests Assistant with Numbers and Calculations
                  </div>
                </el-tooltip>
                <div
                  class="action"
                  @click.stop="handleActionClick(item, $event)"
                >
                  <img src="../../../assets/image/sl.png" alt="" />
                  <!-- Action菜单 -->
                  <div
                    v-show="activeActionMenu === item"
                    class="action-menu"
                    @click.stop
                  >
                    <div class="menu-item delete" @click="handleDelete(item)">
                      <img src="../../../assets/image/tc.png" alt="" />
                      删除
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!--底部-->
      <div class="bottom">
        <div class="username">用户昵称</div>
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
import { ref, onMounted, onUnmounted } from 'vue'

// 定义 props
interface Props {
  isCollapsed: boolean
}

// 定义 emits
const emit = defineEmits<{
  'toggle-sidebar': []
}>()

// 接收 props
const props = defineProps<Props>()

// 悬浮状态管理
const isLogoutHovered = ref(false)
const isLogoutMenuOpen = ref(false)
const hoveredItem = ref<number | null>(null)
const activeActionMenu = ref<number | null>(null)

// 处理点击事件
const handleToggle = () => {
  emit('toggle-sidebar')
}

// 处理新会话
// const handleNewChat = () => {
//   console.log('开启新对话')
//   // 这里可以添加实际的新会话逻辑
// }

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
  isLogoutMenuOpen.value = false
  // 这里可以添加实际的退出登录逻辑
}

// 处理列表项悬浮事件
const handleItemMouseEnter = (item: number) => {
  hoveredItem.value = item
}

const handleItemMouseLeave = () => {
  hoveredItem.value = null
  // 鼠标离开列表项时关闭菜单
  activeActionMenu.value = null
}

// 处理action点击事件
const handleActionClick = (item: number, event: Event) => {
  event.stopPropagation()
  activeActionMenu.value = activeActionMenu.value === item ? null : item
}

// 处理列表项点击事件
const handleItemClick = (item: number) => {
  console.log('点击列表项:', item)
  // 不在这里关闭菜单，让全局监听器处理
}

const handleDelete = (item: number) => {
  console.log('删除项目:', item)
  activeActionMenu.value = null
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

// 生命周期管理
onMounted(() => {
  document.addEventListener('click', handleGlobalClick)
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
      height: 59px;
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
        background: #f1f3f5;
        border-radius: 50%;
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
        transition: background-color 0.2s ease;
        cursor: pointer;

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
  }
}
</style>
