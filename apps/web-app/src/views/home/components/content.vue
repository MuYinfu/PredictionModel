<template>
  <div class="content">
    <div class="top">
      <div v-if="isCollapsed" class="actions">
        <div class="ys" @click="handleToggle">
          <img src="../../../assets/image/ys.png" alt="" />
        </div>
        <div class="xx">
          <img src="../../../assets/image/xx.png" alt="" />
        </div>
      </div>
      <div
        class="model"
        :style="{ left: isCollapsed ? '90px' : '0px' }"
        @click="toggleDropdown"
      >
        <div class="selected">
          {{ selectedModel.name }}
          <svg
            class="arrow"
            :class="{ 'arrow-up': isDropdownOpen }"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M7 10L12 15L17 10"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>
        <div v-show="isDropdownOpen" class="list">
          <div
            v-for="model in modelList"
            :key="model.id"
            class="list-item"
            :class="{ active: model.id === selectedModel.id }"
            @click.stop="selectModel(model)"
          >
            <span class="model-name">{{ model.name }}</span>
            <svg
              v-if="model.id === selectedModel.id"
              class="check-icon"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M20 6L9 17L4 12"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
      <div class="title">纳米技术的定义与应用解析</div>
    </div>

    <!-- 有消息时的布局 -->
    <template v-if="messages.length > 0">
      <!-- 聊天消息容器 - 从上到下布局 -->
      <div class="chat-area-container">
        <ChatArea
          :messages="messages"
          :is-loading="isLoading"
          @regenerate="regenerateMessage"
          @edit-message="handleEditMessage"
        />
      </div>

      <!-- 消息输入区域 - 固定在底部 -->
      <div class="message-area-container">
        <MessageArea
          :show-file-upload="showFileUpload"
          @send-message="handleSendMessage"
        />
      </div>
    </template>

    <!-- 无消息时的居中布局 -->
    <template v-else>
      <div class="no-messages">
        <div class="logo-info">
          <img class="logo" src="../../../assets/image/logo.svg" alt="Nami" />
          <div class="welcome-text">您好，纳米专家</div>
        </div>
        <div class="message-area">
          <MessageArea
            :show-file-upload="showFileUpload"
            @send-message="handleSendMessage"
          />
        </div>
      </div>
    </template>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import MessageArea from './MessageArea.vue'
import ChatArea from '../../../components/ChatArea.vue'
import { useChat } from '../../../composables/useChat'

interface Model {
  id: string
  name: string
}

// 接收 props
defineProps({
  isCollapsed: {
    type: Boolean,
    default: false,
  },
})

// 定义 emits
const emit = defineEmits<{
  'toggle-sidebar': []
}>()

const showFileUpload = ref(true)

// 使用聊天功能
const {
  messages,
  isLoading,
  sendMessage: sendChatMessage,
  regenerateMessage,
  editMessage,
} = useChat()

// 处理点击事件
const handleToggle = () => {
  emit('toggle-sidebar')
}

const modelList = ref<Model[]>([
  { id: '1', name: 'GPT-4o' },
  { id: '2', name: 'GPT-4o-mini' },
  { id: '3', name: 'Claude-3.5-Sonnet' },
  { id: '4', name: 'Claude-3-Haiku' },
  { id: '5', name: 'Gemini-1.5-Pro' },
  { id: '6', name: 'Gemini-1.5-Flash' },
])

const selectedModel = ref<Model>(modelList.value[0])
const isDropdownOpen = ref(false)

const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value
}

const selectModel = (model: Model) => {
  selectedModel.value = model
  isDropdownOpen.value = false
}

const closeDropdown = (event: Event) => {
  const target = event.target as HTMLElement
  if (!target.closest('.model')) {
    isDropdownOpen.value = false
  }
}

const handleSendMessage = async (message: string, files?: File[]) => {
  // 将文件转换为ChatFile格式
  const chatFiles = files?.map(file => ({
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    name: file.name,
    type: file.name.split('.').pop()?.toUpperCase() || 'FILE',
    size: formatFileSize(file.size),
    originalFile: file,
  }))

  await sendChatMessage(message, chatFiles)
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const handleEditMessage = async (messageId: string, newContent: string) => {
  await editMessage(messageId, newContent)
}

onMounted(() => {
  document.addEventListener('click', closeDropdown)
})

onUnmounted(() => {
  document.removeEventListener('click', closeDropdown)
})
</script>
<style lang="scss" scoped>
.content {
  display: flex;
  flex-direction: column;
  height: 100vh;
  position: relative;
}

.chat-area-container {
  flex: 1;
  overflow: hidden;
  padding-bottom: 200px; // 为底部固定的MessageArea留出空间
  min-height: 0; // 允许flex子项收缩
}

.top {
  display: flex;
  position: relative;
  height: 66px;
  line-height: 66px;

  .actions {
    position: absolute;
    top: 12px;
    left: 0px;
    width: 80px;
    height: 42px;
    background: #ffffff;
    border-radius: 20px;
    border: 1px solid #eeeeee;
    display: flex;
    justify-content: center;
    align-items: center;

    .ys {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      margin-right: 2px;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;

      &:hover {
        background: #f1f3f5;
      }

      img {
        width: 18px;
      }
    }

    .xx {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;

      &:hover {
        background: #f1f3f5;
      }

      img {
        width: 18px;
      }
    }
  }

  .model {
    position: absolute;
    top: 50%;
    left: 90px;
    cursor: pointer;
    user-select: none;
    min-width: 130px;
    border-radius: 16px;
    height: 32px;
    transform: translate(0, -50%);

    &:hover {
      background: #f1f3f5;
    }

    .selected {
      padding: 0px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 14px;
      font-weight: 500;
      color: #111111;
      line-height: 1.5;
      height: 32px;
      line-height: 32px;

      .arrow {
        width: 16px;
        height: 16px;
        color: #6b7280;
        transition: transform 0.2s ease;
        flex-shrink: 0;
        margin-left: 8px;

        &.arrow-up {
          transform: rotate(180deg);
        }
      }
    }

    .list {
      width: 156px;
      height: 160px;
      background: #ffffff;
      box-shadow: 0px 0px 9px 1px rgba(153, 153, 153, 0.1);
      border-radius: 12px;
      border: 1px solid #eeeeee;

      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      z-index: 10;
      margin-top: 4px;
      overflow-y: auto;
      overflow-x: hidden;
      padding: 7px;
      box-sizing: border-box;
      scrollbar-width: none;

      // 隐藏滚动条
      &::-webkit-scrollbar {
        display: none;
      }

      .list-item {
        width: 142px;
        height: 34px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        cursor: pointer;
        padding: 0 13px;
        line-height: 34px;

        &:hover {
          background-color: #f9fafb;
        }

        &.active {
          background-color: #f3f4f6;
          font-weight: 500;
        }

        .model-name {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-weight: 400;
          font-size: 14px;
          color: #111111;
          flex: 1;
          line-height: 1;
        }

        .check-icon {
          width: 16px;
          height: 16px;
          color: #10b981;
          flex-shrink: 0;
        }
      }
    }

    &:hover {
      border-color: #d1d5db;
    }
  }

  .title {
    font-weight: 500;
    font-size: 16px;
    color: #111111;
    width: 100%;
    text-align: center;

    // 与左侧导航保持一致，在768px以下隐藏标题
    @media (max-width: 768px) {
      display: none;
    }
  }
}

.no-messages {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  flex-direction: column;

  .logo-info {
    display: flex;
    align-items: center;
    margin-bottom: 32px;
    font-weight: 500;
    font-size: 24px;
    color: #111111;

    .logo {
      width: 76px;
    }

    .welcome-text {
      margin-left: 10px;
    }
  }
}

.message-area-container {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 100;
}

.display-flex {
  display: flex;
}

.justify-content-center {
  justify-content: center;
}

.justify-content-between {
  justify-content: space-between;
}

.align-items-center {
  align-items: center;
}

.flex-direction-column {
  flex-direction: column;
}
</style>
