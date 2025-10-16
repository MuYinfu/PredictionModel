<template>
  <div class="content">
    <div class="top">
      <div v-if="isCollapsed" class="actions">
        <div class="ys" @click="handleToggle">
          <img src="../../../assets/image/ys.png" alt="" />
        </div>
        <div class="xx" @click="handleNewChat">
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
      <div class="title">{{ currentSessionTitle }}</div>
    </div>

    <!-- 有消息或（增量模式）正在加载会话历史时的布局；eager 模式需等全部加载完成再展示 -->
    <template
      v-if="
        isEagerMode
          ? messages.length > 0
          : messages.length > 0 || isLoadingMessages
      "
    >
      <!-- 聊天消息容器 - 从上到下布局 -->
      <div class="chat-area-container">
        <ChatArea
          :messages="messages"
          :is-loading="isLoading"
          :is-loading-more="isLoadingMore"
          :has-more="isEagerMode ? false : hasMoreMessages"
          :load-more-mode="'reveal'"
          @regenerate="regenerateMessage"
          @edit-message="editMessage"
          @load-more="handleLoadMore"
        />
      </div>

      <!-- 消息输入区域 - 固定在底部 -->
      <div class="message-area-container">
        <MessageArea
          :show-file-upload="showFileUpload"
          :is-loading="isLoading"
          :is-streaming="isStreaming"
          @send-message="handleSendMessage"
          @stop-message="handleStopMessage"
        />
      </div>
    </template>

    <!-- 无消息且不在加载时的居中布局 -->
    <template v-else>
      <div class="no-messages">
        <div class="logo-info">
          <img class="logo" src="../../../assets/image/logo.svg" alt="Nami" />
          <div class="welcome-text">您好，纳米专家</div>
        </div>
        <div class="message-area">
          <MessageArea
            :show-file-upload="showFileUpload"
            :is-loading="isLoading"
            @send-message="handleSendMessage"
            @stop-message="handleStopMessage"
          />
        </div>
      </div>
    </template>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import MessageArea from './MessageArea.vue'
import ChatArea from '../../../components/ChatArea.vue'
import { useChat } from '../../../composables/useChat'
import { useChatStore } from '@/stores/chat'
import { sessionInfo } from '@/api/chat'
import { CHAT_LOAD_MODE, EAGER_PAGE_SIZE } from '@/constants/chat'
import { loadAllSessionHistory } from '@/composables/useSessionLoader'
import type { Model, SessionMessage, ChatMessage, ChatFile } from '@/types/chat'

const chatStore = useChatStore()
const router = useRouter()
const route = useRoute()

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

// 常量开关：是否为“先加载全部再展示”的模式
const isEagerMode = computed(() => CHAT_LOAD_MODE === 'eager')

// 使用聊天功能
const {
  messages,
  isLoading,
  isStreaming,
  sendMessage: sendChatMessage,
  regenerateMessage,
  editMessage,
  clearMessages,
  setMessages,
  stopMessage: stopChatMessage,
} = useChat()

// 消息加载状态
const isLoadingMessages = ref(false) // 首次或通用加载状态
const isLoadingMore = ref(false) // 仅用于“加载更多”的状态
const hasMoreMessages = ref(true)
const currentCursor = ref(0) // 游标分页的当前位置
const suppressInitialFetch = ref(false)
const lastRequestedSessionId = ref<number | null>(null)

// 将API返回的SessionMessage转换为ChatMessage格式
const convertSessionMessageToChatMessage = (
  sessionMessage: SessionMessage
): ChatMessage[] => {
  const messages: ChatMessage[] = []

  // 用户消息
  if (sessionMessage.content) {
    messages.push({
      id: `user_${sessionMessage.id}`,
      type: 'user',
      content: sessionMessage.content,
      timestamp: new Date(sessionMessage.created_at * 1000), // 转换为毫秒
      streaming: false,
      isStreaming: false,
      // 将后端 file 字段映射为前端 ChatFile 结构
      files: Array.isArray(sessionMessage.file)
        ? sessionMessage.file.map(f => ({
            id: `${sessionMessage.id}_${Math.random()
              .toString(36)
              .slice(2, 8)}`,
            original_name: f.name,
            saved_name: f.name,
            save_path: f.path,
            file_size: f.size,
            content_type: f.content_type,
          }))
        : undefined,
    })
  }

  // AI回复消息
  if (sessionMessage.return) {
    messages.push({
      id: `ai_${sessionMessage.id}`,
      type: 'ai',
      content: sessionMessage.return,
      timestamp: new Date(sessionMessage.created_at * 1000), // 转换为毫秒
      streaming: false,
      isStreaming: false,
      // 根据后端会话消息的 finished 字段标记是否被终止
      // 0 为正常，1 为正异常
      terminated: sessionMessage.finished === 1,
    })
  }
  return messages
}

// 加载会话消息
const loadSessionMessages = async (sessionId: number, cursor = 0, num = 15) => {
  if (isLoadingMessages.value) return

  try {
    isLoadingMessages.value = true
    // 标记当前请求的会话ID，用于响应校验
    lastRequestedSessionId.value = sessionId

    const response = await sessionInfo({
      session_id: sessionId,
      id: cursor,
      num: num,
    })

    // 如果在请求期间切换了会话，放弃应用旧会话的响应
    if (lastRequestedSessionId.value !== sessionId) {
      return
    }

    if (response.sessions && response.sessions.length > 0) {
      // 转换消息格式
      const newMessages: ChatMessage[] = []
      response.sessions.forEach(sessionMessage => {
        const convertedMessages =
          convertSessionMessageToChatMessage(sessionMessage)
        newMessages.push(...convertedMessages)
      })

      // 按时间戳排序（升序，最早的消息在前）
      newMessages.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())

      if (cursor === 0) {
        // 首次加载：若本地已有消息，合并去重；否则直接设置
        const currentMessages = messages.value
        if (currentMessages.length === 0) {
          setMessages(newMessages)
        } else {
          const allMessages = [...newMessages, ...currentMessages]
          allMessages.sort(
            (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
          )
          const uniqueMessages = allMessages.filter(
            (message, index, array) =>
              array.findIndex(m => m.id === message.id) === index
          )
          setMessages(uniqueMessages)
        }
      } else {
        // 加载更多，智能合并历史消息
        const currentMessages = messages.value
        const allMessages = [...newMessages, ...currentMessages]

        // 按时间戳重新排序，确保消息顺序正确
        allMessages.sort(
          (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
        )

        // 去重处理（基于消息ID）
        const uniqueMessages = allMessages.filter(
          (message, index, array) =>
            array.findIndex(m => m.id === message.id) === index
        )

        setMessages(uniqueMessages)
      }

      // 更新游标位置（使用最早消息的ID作为下一次查询的游标）
      if (response.sessions.length > 0) {
        const earliestById = response.sessions.reduce(
          (min, s) => (s.id < min.id ? s : min),
          response.sessions[0]
        )
        const prevCursor = currentCursor.value
        currentCursor.value = earliestById.id
        console.log('load more cursor updated', {
          prevCursor,
          newCursor: currentCursor.value,
          earliestId: earliestById.id,
          count: response.sessions.length,
        })
      }

      // 检查是否还有更多消息
      hasMoreMessages.value = response.sessions.length === num
      console.log('loadSessionMessages result', {
        request: { cursor, num },
        returned: response.sessions.length,
        hasMore: hasMoreMessages.value,
      })
    } else {
      // 没有更多消息
      hasMoreMessages.value = false
      if (cursor === 0) {
        // 首次加载但没有历史消息时，若本地正在发送或已有本地消息，则不清空
        const hasLocalMessages = messages.value.length > 0
        if (!isLoading.value && !isStreaming.value && !hasLocalMessages) {
          clearMessages()
        }
      }
    }
  } catch (error) {
    console.error('加载会话消息失败:', error)
    if (cursor === 0) {
      // 首次加载失败，清空消息列表
      clearMessages()
    }
  } finally {
    isLoadingMessages.value = false
  }
}

// 监听路由变化，加载对应会话的消息
watch(
  () => route.params.sessionId,
  newSessionId => {
    if (newSessionId && newSessionId !== 'default') {
      if (suppressInitialFetch.value) {
        suppressInitialFetch.value = false
        currentCursor.value = 0
        hasMoreMessages.value = !isEagerMode.value
        return
      }
      const sessionId = parseInt(newSessionId as string, 10)
      if (!isNaN(sessionId)) {
        // 切换会话时中断可能的流式响应，并清空当前消息，避免缓存混入
        stopChatMessage()
        currentCursor.value = 0
        hasMoreMessages.value = !isEagerMode.value
        clearMessages()
        // 根据模式加载：eager 先抓取全部历史后再展示；incremental 维持原逻辑
        if (isEagerMode.value) {
          isLoadingMessages.value = true
          ;(async () => {
            try {
              const allSessions = await loadAllSessionHistory(
                sessionId,
                EAGER_PAGE_SIZE
              )
              const newMessages: ChatMessage[] = []
              allSessions.forEach(sessionMessage => {
                const convertedMessages =
                  convertSessionMessageToChatMessage(sessionMessage)
                newMessages.push(...convertedMessages)
              })
              // 按时间升序
              newMessages.sort(
                (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
              )
              setMessages(newMessages)
              // 全部加载完成后，不再有更多
              hasMoreMessages.value = false
              // 设置游标为最早id（以防后续需要）
              if (allSessions.length > 0) {
                const earliestById = allSessions.reduce(
                  (min, s) => (s.id < min.id ? s : min),
                  allSessions[0]
                )
                currentCursor.value = earliestById.id
              }
            } catch (err) {
              console.error('eager 加载历史失败:', err)
            } finally {
              isLoadingMessages.value = false
            }
          })()
        } else {
          // 增量模式：按页加载
          loadSessionMessages(sessionId)
        }
      }
    } else {
      // 没有会话ID或为默认值，清空消息
      clearMessages()
    }
  },
  { immediate: true }
)

// 处理加载更多消息
const handleLoadMore = async () => {
  if (isEagerMode.value) return // eager 模式不需要向上加载更多
  const sessionId = parseInt(route.params.sessionId as string, 10)
  if (
    !isNaN(sessionId) &&
    hasMoreMessages.value &&
    !isLoadingMessages.value &&
    !isLoadingMore.value
  ) {
    console.log('handleLoadMore', {
      sessionId,
      cursor: currentCursor.value,
      hasMore: hasMoreMessages.value,
      isLoadingMessages: isLoadingMessages.value,
      isLoadingMore: isLoadingMore.value,
    })
    isLoadingMore.value = true
    try {
      await loadSessionMessages(sessionId, currentCursor.value, 15)
      console.log('handleLoadMore done', {
        cursor: currentCursor.value,
        hasMore: hasMoreMessages.value,
      })
    } finally {
      isLoadingMore.value = false
    }
  }
}

// 处理点击事件
const handleToggle = () => {
  emit('toggle-sidebar')
}

const handleNewChat = () => {
  console.log('开启新对话')
  // 先清空当前会话，再跳转到home页面
  chatStore.setCurrentSession(null)
  router.push('/home')
}

// 使用 chat store 中的模型数据
const modelList = computed(() => chatStore.models)
const selectedModel = computed(
  () => chatStore.selectedModel || { id: '', name: '加载中...' }
)

// 当前会话标题
const currentSessionTitle = computed(() => {
  const currentSession = chatStore.currentSession
  if (!currentSession) {
    return '新对话'
  }

  // 如果会话有标题且不为空，使用会话标题
  if (currentSession.title && currentSession.title.trim()) {
    return currentSession.title
  }

  // 如果会话没有标题，根据消息数量显示不同的默认标题
  const messageCount = messages.value.length
  if (messageCount === 0) {
    return '新对话'
  } else {
    return `对话 ${currentSession.id}`
  }
})
const isDropdownOpen = ref(false)

const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value
}

const selectModel = (model: Model) => {
  chatStore.setSelectedModel(model)
  isDropdownOpen.value = false

  // 更新路由参数，保持当前会话ID，更新模型ID
  const currentSessionId = chatStore.currentSessionId
  if (currentSessionId) {
    router.push(`/home/${currentSessionId}/${model.id}`)
  } else {
    // 如果没有当前会话，只更新模型ID，会话ID使用默认值
    router.push(`/home/default/${model.id}`)
  }
}

const closeDropdown = (event: Event) => {
  const target = event.target as HTMLElement
  if (!target.closest('.model')) {
    isDropdownOpen.value = false
  }
}

const handleSendMessage = async (
  message: string,
  files?: ChatFile[],
  think?: number
) => {
  console.log(chatStore)
  // 检查是否有选中的会话，如果没有选中会话则先创建新会话
  if (!chatStore.currentSessionId) {
    try {
      suppressInitialFetch.value = true
      const newSession = await chatStore.createSession()
      console.log('没有选中会话，已自动创建新会话')
      // 跳转到新会话的路由，包含模型ID
      const modelId = chatStore.selectedModel?.id || 'default'
      router.push(`/home/${newSession.id}/${modelId}`)
    } catch (error) {
      console.error('创建新会话失败:', error)
      return // 如果创建会话失败，不继续发送消息
    }
  }

  await sendChatMessage(message, files, think)
}

const handleStopMessage = () => {
  // 调用 useChat 中的停止方法
  stopChatMessage()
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
  padding-bottom: 200px; // 为底部固定的MessageArea留出空间
  min-height: 0; // 允许flex子项收缩
  overflow-y: auto;
  overflow-x: hidden;
  scroll-behavior: smooth;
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
      max-height: 160px;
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
  /* 常量开关替代旧的UI切换，这里移除相关样式 */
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
