<template>
  <div class="chat-area">
    <!-- 消息列表 -->
    <div ref="messagesContainer" class="messages-list">
      <!-- 顶部加载更多占位 -->
      <div v-if="isLoadingMore" class="loading-more">
        <div class="loading-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
      <div
        v-for="message in messages"
        :key="message.id"
        class="message-item"
        :class="{
          'user-message': message.type === 'user',
          'ai-message': message.type === 'ai',
        }"
      >
        <!-- 用户消息 -->
        <div
          v-if="message.type === 'user'"
          style="
            width: 100%;
            justify-content: flex-end;
            display: flex;
            flex-direction: column;
            align-items: flex-end;
          "
        >
          <div class="message-content">
            <!-- 文件列表显示 -->
            <div
              v-if="message.files && message.files.length > 0"
              class="message-files"
            >
              <div
                v-for="file in message.files"
                :key="file.id"
                class="file-item"
              >
                <div class="file-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path
                      d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                    />
                    <polyline points="14,2 14,8 20,8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10,9 9,9 8,9" />
                  </svg>
                </div>
                <div class="file-info">
                  <div class="file-name">{{ file.original_name }}</div>
                  <div class="file-details">
                    {{ file.content_type }} •
                    {{ formatFileSize(file.file_size) }}
                  </div>
                </div>
              </div>
            </div>

            <!-- 正常显示状态 -->
            <div v-if="message.content" class="message-text">
              <MarkdownContent :content="message.content" />
            </div>
            <!-- <div class="message-time">
                {{ formatTime(message.timestamp) }}
              </div> -->
          </div>

          <div v-show="shouldShowActions(message)" class="message-actions">
            <button
              class="action-btn"
              title="复制"
              @click="copyMessage(message)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path
                  d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
                />
              </svg>
            </button>
            <!-- <button
              class="action-btn"
              title="重新发送"
              @click="startEdit(message)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
                />
                <path
                  d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
                />
              </svg>
            </button> -->
          </div>

          <!-- 编辑输入框 -->
          <div v-if="editingMessageId === message.id" class="edit-container">
            <textarea
              ref="editTextarea"
              v-model="editingContent"
              class="edit-textarea"
              placeholder="输入新的消息内容..."
              @keydown="handleEditKeydown"
            />
            <div class="edit-actions">
              <button class="edit-btn cancel-btn" @click="cancelEdit">
                取消
              </button>
              <button class="edit-btn save-btn" @click="saveEdit(message)">
                发送
              </button>
            </div>
          </div>
        </div>

        <!-- AI消息 -->
        <div v-if="message.type === 'ai'" style="width: 100%">
          <div class="message-content">
            <div class="message-text">
              <StreamingMessage
                :content="message.content"
                :is-streaming="message.isStreaming"
                :terminated="message.terminated"
                @thinking-toggle="handleThinkingToggle"
              />
            </div>
          </div>

          <div v-show="shouldShowActions(message)" class="message-actions">
            <button
              class="action-btn"
              title="复制"
              @click="copyMessage(message)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path
                  d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
                />
              </svg>
            </button>
            <!-- <button
              class="action-btn"
              title="重新生成"
              @click="regenerateMessage(message)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <polyline points="23 4 23 10 17 10" />
                <polyline points="1 20 1 14 7 14" />
                <path
                  d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"
                />
              </svg>
            </button> -->
            <!-- <button
              class="action-btn"
              :class="{ liked: message.liked }"
              title="点赞"
              @click="toggleLike(message)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                />
              </svg>
            </button> -->
          </div>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-if="isLoading" class="loading-message">
        <div class="message-content">
          <div class="loading-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted, onUnmounted, watch } from 'vue'
import MarkdownContent from './MarkdownContent.vue'

import { type ChatMessage } from '../types/chat'
import { ElMessage } from 'element-plus'

interface Props {
  messages: ChatMessage[]
  isLoading?: boolean
  isLoadingMore?: boolean
  hasMore?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isLoading: false,
  isLoadingMore: false,
  hasMore: true,
})

const emit = defineEmits<{
  regenerate: [message: ChatMessage]
  editMessage: [messageId: string, newContent: string]
  loadMore: []
}>()

const messagesContainer = ref<HTMLElement>()
// 外层滚动容器（.chat-area-container），用于扩大滚动触发区域
const scrollEl = ref<HTMLElement>()
const editTextarea = ref<HTMLTextAreaElement>()

// 编辑相关状态
// const hoveredMessageId = ref<string | null>(null)
const editingMessageId = ref<string | null>(null)
const editingContent = ref('')

// 滚动控制状态
const isUserInteracting = ref(false)
// 抑制因“向上加载更多”导致的自动滚动
const suppressAutoScrollByLoadMore = ref(false)
// 首次加载出现消息时的短暂自动滚动窗口
const initialLoadAutoScroll = ref(false)
const initialLoadTimer = ref<number | null>(null)
const previousMessagesLength = ref(0)
// 程序触发的滚动（避免误触发加载更多）
const isProgrammaticScroll = ref(false)
// 记录上一次滚动位置，用于判断滚动方向
const lastScrollTop = ref(0)
// 顶部阈值，避免重复触发
const NEAR_TOP_PX = 100
// 加载更多触发锁，防止连续触发
const loadMoreLock = ref(false)
// 记录是否处于顶部阈值区域（仅用于辅助判断和统计）
const wasNearTop = ref(false)
// 触摸起点，用于移动端在顶部的上拉触发
const touchStartY = ref<number | null>(null)
// 手势状态：允许在顶部无需离开即可再次触发，但必须是新手势
const WHEEL_END_MS = 250
// 加载更多完成后的顶部手势冷却，避免同一次上滑连续触发
const TOP_GESTURE_COOLDOWN_MS = 800
const topGestureCooldownUntil = ref<number | null>(null)
const wheelGestureActive = ref(false)
const wheelGestureTriggered = ref(false)
const wheelEndTimer = ref<number | null>(null)
const touchGestureActive = ref(false)
const touchGestureTriggered = ref(false)
// 加载更多前记录内容高度，用于结束后按新增高度平滑上滚
const preLoadScrollHeight = ref<number | null>(null)

// 延迟显示状态
const delayedShowActions = ref(new Map<string, boolean>())

// 格式化文件大小
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 检测消息是否应该显示操作按钮
// 常量定义
const ACTIONS_DELAY_MS = 500

// 辅助函数：检查AI思考状态
const checkAIThinkingState = (content: string) => {
  const hasThinkStart = content.includes('<think>')
  const hasThinkEnd = content.includes('</think>')

  // AI正在思考中
  if (hasThinkStart && !hasThinkEnd) {
    return { isThinking: true, hasMainContent: false }
  }

  // AI思考完成，检查是否有主要内容
  if (hasThinkStart && hasThinkEnd) {
    const mainContent = content.replace(/<think>[\s\S]*?<\/think>/, '').trim()
    return { isThinking: false, hasMainContent: !!mainContent }
  }

  return { isThinking: false, hasMainContent: true }
}

// 辅助函数：检查全局状态是否应该隐藏操作按钮
const shouldHideActionsGlobally = () => {
  // 正在加载时隐藏所有操作按钮
  if (props.isLoading) {
    return true
  }

  // 检查最后一条AI消息的状态
  const lastMessage = props.messages[props.messages.length - 1]
  if (!lastMessage || lastMessage.type !== 'ai') {
    return false
  }

  // 如果消息已终止，需要检查是否有主要内容
  if (lastMessage.terminated) {
    const { hasMainContent } = checkAIThinkingState(lastMessage.content)
    // 如果没有主要内容，隐藏操作按钮
    return !hasMainContent
  }

  // AI消息正在流式输出
  if (lastMessage.isStreaming || lastMessage.streaming) {
    return true
  }

  // 检查AI思考状态
  const { isThinking, hasMainContent } = checkAIThinkingState(
    lastMessage.content
  )

  // AI正在思考或思考完成但无主要内容时隐藏
  return isThinking || !hasMainContent
}

// 辅助函数：检查消息是否已完成
const isMessageCompleted = (message: ChatMessage): boolean => {
  if (message.type === 'user') {
    // 用户消息发送后即为完成状态
    return true
  }

  if (message.type === 'ai') {
    // AI消息需要检查是否还在流式输出
    return !message.isStreaming && !message.streaming
  }

  return true
}

// 辅助函数：处理消息的延迟显示逻辑
const handleDelayedShow = (message: ChatMessage): boolean => {
  const messageId = message.id

  // 如果消息还未完成，不显示按钮
  if (!isMessageCompleted(message)) {
    return false
  }

  // 如果已经设置了延迟显示，返回当前状态
  if (delayedShowActions.value.has(messageId)) {
    return delayedShowActions.value.get(messageId) || false
  }

  // 开始延迟计时
  setTimeout(() => {
    delayedShowActions.value.set(messageId, true)
  }, ACTIONS_DELAY_MS)

  return false
}

// 主函数：判断是否显示操作按钮
const shouldShowActions = (message: ChatMessage): boolean => {
  // 全局状态检查
  if (shouldHideActionsGlobally()) {
    return false
  }

  const lastMessage = props.messages[props.messages.length - 1]
  const isLastMessage = lastMessage?.id === message.id

  // 用户消息：最后一条消息延迟显示，其他直接显示
  if (message.type === 'user') {
    if (isLastMessage) {
      return handleDelayedShow(message)
    }
    return true
  }

  // AI消息：处理延迟显示逻辑
  if (message.type === 'ai') {
    if (isLastMessage) {
      // 最后一条AI消息：实现延迟显示
      return handleDelayedShow(message)
    }

    // 非最后一条AI消息：直接显示
    return true
  }

  return true
}

// 提取AI回复的主要内容（去除思考过程）
const extractMainContent = (content: string): string => {
  // 如果是用户消息，直接返回原内容
  if (!content.includes('<think>')) {
    return content
  }

  // 检查是否有完整的思考标签对
  const hasThinkStart = content.includes('<think>')
  const hasThinkEnd = content.includes('</think>')

  if (hasThinkStart && hasThinkEnd) {
    // 有完整的思考标签对，移除思考过程内容
    const mainContent = content.replace(/<think>[\s\S]*?<\/think>/, '').trim()
    return mainContent
  } else if (hasThinkStart && !hasThinkEnd) {
    // 只有开始标签，说明思考过程被终止
    // 简单处理：返回 <think> 标签之前的内容
    const thinkStartIndex = content.indexOf('<think>')
    const beforeThinkContent = content.substring(0, thinkStartIndex).trim()
    return beforeThinkContent
  }

  return content
}

// 复制消息
const copyMessage = async (message: ChatMessage) => {
  try {
    // 获取要复制的内容
    let contentToCopy = message.content

    // 如果是AI消息，只复制主要回复内容，不包括思考过程
    if (message.type === 'ai') {
      contentToCopy = extractMainContent(message.content)
    }

    // 检查是否支持 Clipboard API
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(contentToCopy)
      ElMessage.success('复制成功')
    } else {
      // 降级方案：使用传统的 document.execCommand
      const textArea = document.createElement('textarea')
      textArea.value = contentToCopy
      textArea.style.position = 'fixed'
      textArea.style.left = '-999999px'
      textArea.style.top = '-999999px'
      document.body.appendChild(textArea)
      textArea.focus()
      textArea.select()

      const successful = document.execCommand('copy')
      document.body.removeChild(textArea)

      if (successful) {
        ElMessage.success('复制成功')
      } else {
        throw new Error('execCommand copy failed')
      }
    }
  } catch (err) {
    console.error('复制失败:', err)
    ElMessage.error('复制失败，请手动选择文本进行复制')
  }
}

// 重新生成消息
// const regenerateMessage = (message: ChatMessage) => {
//   emit('regenerate', message)
// }

// 切换点赞状态
// const toggleLike = (_message: ChatMessage) => {
//   // TODO: 实现点赞功能
// }

// 开始重新发送消息
// const startEdit = (message: ChatMessage) => {
//   editingMessageId.value = message.id
//   editingContent.value = '' // 设置为空字符串，让用户输入新内容
//   hoveredMessageId.value = null

//   // 下一帧聚焦到文本框
//   nextTick(() => {
//     if (editTextarea.value) {
//       editTextarea.value.focus()
//     }
//   })
// }

// 取消重新发送
const cancelEdit = () => {
  editingMessageId.value = null
  editingContent.value = ''
}

// 发送新消息
const saveEdit = (message: ChatMessage) => {
  if (editingContent.value.trim()) {
    emit('editMessage', message.id, editingContent.value.trim())
  }
  // 清空编辑状态和内容
  editingMessageId.value = null
  editingContent.value = ''
}

// 处理重新发送时的键盘事件
const handleEditKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    const message = props.messages.find(m => m.id === editingMessageId.value)
    if (message) {
      saveEdit(message)
    }
  } else if (event.key === 'Escape') {
    event.preventDefault()
    cancelEdit()
  }
}

// 处理思考过程切换
const handleThinkingToggle = (_isExpanded: boolean) => {
  // 设置用户交互标志，暂时禁用自动滚动
  isUserInteracting.value = true

  // 500ms 后重新启用自动滚动
  setTimeout(() => {
    isUserInteracting.value = false
  }, 500)
}

// 滚动到底部
const scrollToBottom = () => {
  isProgrammaticScroll.value = true
  nextTick(() => {
    const el = scrollEl.value || messagesContainer.value
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    }
    // 延迟取消程序滚动标记，避免紧邻的滚动事件误判
    setTimeout(() => {
      isProgrammaticScroll.value = false
    }, 200)
  })
}

// 滚动到顶部
const scrollToTop = () => {
  isProgrammaticScroll.value = true
  nextTick(() => {
    const el = scrollEl.value || messagesContainer.value
    if (el) {
      el.scrollTo({ top: 0, behavior: 'smooth' })
    }
    // 延迟取消程序滚动标记，避免紧邻的滚动事件误判
    setTimeout(() => {
      isProgrammaticScroll.value = false
    }, 200)
  })
}

// 判断是否允许自动下滚
const shouldAutoScrollDown = (): boolean => {
  if (isUserInteracting.value) {
    return false
  }
  if (suppressAutoScrollByLoadMore.value) {
    return false
  }

  const lastMessage = props.messages[props.messages.length - 1]
  // 流式回答或正在发送时允许自动下滚
  if (props.isLoading) {
    return true
  }
  if (lastMessage && (lastMessage.isStreaming || lastMessage.streaming)) {
    return true
  }

  // 首次加载消息出现时允许一次性下滚
  if (initialLoadAutoScroll.value) {
    return true
  }

  return false
}

// 监听DOM变更（包括流式内容追加），在允许条件下自动滚动到底部
const observer = new MutationObserver(() => {
  if (shouldAutoScrollDown()) {
    scrollToBottom()
  }
})

// 统一的触发函数：触发加载更多并设置锁与抑制下滚
const triggerLoadMore = () => {
  // 强制单次：仅在加载完成后解锁
  if (loadMoreLock.value) {
    console.log('triggerLoadMore ignored: locked')
    return
  }
  loadMoreLock.value = true
  console.log('triggerLoadMore locked', loadMoreLock.value)
  emit('loadMore')
  suppressAutoScrollByLoadMore.value = true
  setTimeout(() => {
    suppressAutoScrollByLoadMore.value = false
  }, 500)
}

// 处理滚动加载更多
const handleScroll = () => {
  const el = scrollEl.value || messagesContainer.value
  if (!el) return

  // 在加载更多、程序滚动、无更多或首次加载滚动窗口内，忽略用户触发加载更多
  if (
    props.isLoadingMore ||
    isProgrammaticScroll.value ||
    !props.hasMore ||
    initialLoadAutoScroll.value ||
    props.isLoading
  )
    return

  const { scrollTop } = el

  // 判断滚动方向，仅在向上滚动时考虑加载更多
  const isScrollingUp = scrollTop < lastScrollTop.value
  lastScrollTop.value = scrollTop

  // 内容未溢出（无滚动条）时不触发加载更多
  const canScroll = el.scrollHeight > el.clientHeight
  if (!canScroll) return

  const isNearTop = scrollTop <= NEAR_TOP_PX
  // 在接近顶部并且从非近顶进入近顶的“向上滚动”时触发加载更多
  // 已在顶部时的手势触发由 wheel/touch 事件单独处理，避免“停在顶部”自动连发
  if (
    isScrollingUp &&
    isNearTop &&
    !wasNearTop.value &&
    !loadMoreLock.value &&
    // 若存在明确的滚轮或触摸手势激活，则交给对应手势处理器，避免重复
    !wheelGestureActive.value &&
    !touchGestureActive.value
  ) {
    console.log('scroll trigger', {
      isScrollingUp,
      isNearTop,
      wasNearTop: wasNearTop.value,
      loadMoreLock: loadMoreLock.value,
      wheelGestureActive: wheelGestureActive.value,
      touchGestureActive: touchGestureActive.value,
    })
    triggerLoadMore()
  }

  // 更新近顶状态
  wasNearTop.value = isNearTop
}

// 在顶部时，用户的上滚手势（鼠标滚轮向上）也应触发加载更多
const handleWheel = (e: WheelEvent) => {
  const el = scrollEl.value || messagesContainer.value
  if (!el) return
  if (
    props.isLoadingMore ||
    isProgrammaticScroll.value ||
    !props.hasMore ||
    initialLoadAutoScroll.value ||
    props.isLoading
  )
    return

  const { scrollTop } = el
  const isNearTop = scrollTop <= NEAR_TOP_PX
  const isWheelUp = e.deltaY < 0
  // 轮播手势：新一次向上滚轮手势在顶部触发一次
  if (isWheelUp && !wheelGestureActive.value) {
    wheelGestureActive.value = true
    wheelGestureTriggered.value = false
  }
  // 刷新“手势结束”定时器（任意滚轮事件均刷新）
  if (wheelEndTimer.value) {
    clearTimeout(wheelEndTimer.value)
  }
  wheelEndTimer.value = window.setTimeout(() => {
    wheelGestureActive.value = false
    wheelGestureTriggered.value = false
    wheelEndTimer.value = null
  }, WHEEL_END_MS)

  if (
    isWheelUp &&
    isNearTop &&
    !loadMoreLock.value &&
    !wheelGestureTriggered.value &&
    // 冷却期内不触发，保证一次手势只触发一次
    (!topGestureCooldownUntil.value ||
      Date.now() >= topGestureCooldownUntil.value)
  ) {
    console.log('wheel trigger', {
      isWheelUp,
      isNearTop,
      loadMoreLock: loadMoreLock.value,
      wheelGestureActive: wheelGestureActive.value,
      wheelGestureTriggered: wheelGestureTriggered.value,
      inCooldown:
        topGestureCooldownUntil.value != null &&
        Date.now() < topGestureCooldownUntil.value,
    })
    triggerLoadMore()
    wheelGestureTriggered.value = true
  }
}

// 触摸开始：记录起点
const handleTouchStart = (e: TouchEvent) => {
  const touch = e.touches[0]
  touchStartY.value = touch.clientY
  touchGestureActive.value = true
  touchGestureTriggered.value = false
}

// 触摸移动：在顶部时向下滑（手指向下，内容试图上滚）触发加载更多
const handleTouchMove = (e: TouchEvent) => {
  const el = scrollEl.value || messagesContainer.value
  if (!el) return
  if (
    props.isLoadingMore ||
    isProgrammaticScroll.value ||
    !props.hasMore ||
    initialLoadAutoScroll.value ||
    props.isLoading
  )
    return

  const { scrollTop } = el
  const isNearTop = scrollTop <= NEAR_TOP_PX
  if (touchStartY.value != null) {
    const currentY = e.touches[0].clientY
    const dy = currentY - touchStartY.value
    const fingerMovesDown = dy > 20 // 阈值，避免误触
    // 顶部下拉：一次手势仅触发一次
    if (
      fingerMovesDown &&
      isNearTop &&
      !loadMoreLock.value &&
      !touchGestureTriggered.value &&
      (!topGestureCooldownUntil.value ||
        Date.now() >= topGestureCooldownUntil.value)
    ) {
      console.log('touch trigger', {
        fingerMovesDown,
        isNearTop,
        loadMoreLock: loadMoreLock.value,
        touchGestureActive: touchGestureActive.value,
        touchGestureTriggered: touchGestureTriggered.value,
        inCooldown:
          topGestureCooldownUntil.value != null &&
          Date.now() < topGestureCooldownUntil.value,
      })
      triggerLoadMore()
      touchGestureTriggered.value = true
    }
  }
}

// 触摸结束：结束一次手势，允许下一次触发
const handleTouchEnd = () => {
  touchStartY.value = null
  touchGestureActive.value = false
  touchGestureTriggered.value = false
}

onMounted(() => {
  if (messagesContainer.value) {
    observer.observe(messagesContainer.value, {
      childList: true,
      subtree: true,
      characterData: true,
    })
    // 识别外层滚动容器（扩大滚动区域）
    const outer = messagesContainer.value.closest(
      '.chat-area-container'
    ) as HTMLElement | null
    scrollEl.value = outer || messagesContainer.value
    // 添加滚动监听到外层容器
    scrollEl.value.addEventListener('scroll', handleScroll)
    // 顶部手势触发：滚轮与触摸
    scrollEl.value.addEventListener('wheel', handleWheel, { passive: true })
    scrollEl.value.addEventListener('touchstart', handleTouchStart, {
      passive: true,
    })
    scrollEl.value.addEventListener('touchmove', handleTouchMove, {
      passive: true,
    })
    scrollEl.value.addEventListener('touchend', handleTouchEnd, {
      passive: true,
    })
    // 初始化滚动位置
    lastScrollTop.value = scrollEl.value.scrollTop
    wasNearTop.value = lastScrollTop.value <= NEAR_TOP_PX
  }
  scrollToBottom()
})

onUnmounted(() => {
  observer.disconnect()
  // 移除滚动监听
  const el = scrollEl.value || messagesContainer.value
  if (el) {
    el.removeEventListener('scroll', handleScroll)
    el.removeEventListener('wheel', handleWheel)
    el.removeEventListener('touchstart', handleTouchStart)
    el.removeEventListener('touchmove', handleTouchMove)
    el.removeEventListener('touchend', handleTouchEnd)
  }
})

// 暴露方法给父组件
defineExpose({
  scrollToBottom,
  scrollToTop,
})

// 监听消息数量变化，用于识别首次从无到有的加载
watch(
  () => props.messages.length,
  (newLen, oldLen) => {
    previousMessagesLength.value = oldLen

    // 从 0 -> >0 视为首次加载最近历史，开启短暂自动滚动窗口
    if (oldLen === 0 && newLen > 0) {
      initialLoadAutoScroll.value = true
      if (initialLoadTimer.value) {
        window.clearTimeout(initialLoadTimer.value)
      }
      initialLoadTimer.value = window.setTimeout(() => {
        initialLoadAutoScroll.value = false
        initialLoadTimer.value = null
      }, 800)
    }
  }
)

// 监听“加载更多”状态，完成后自动滚动到顶部
watch(
  () => props.isLoadingMore,
  (newVal, oldVal) => {
    console.log('isLoadingMore changed', { oldVal, newVal })
    // 加载开始：记录当前内容高度
    if (newVal) {
      const el = scrollEl.value || messagesContainer.value
      preLoadScrollHeight.value = el?.scrollHeight ?? null
    }
    if (oldVal && !newVal) {
      // 加载更多结束：按“新增高度”向上平滑滚动，避免瞬间填充无动画
      const el = scrollEl.value || messagesContainer.value
      if (el) {
        const before = preLoadScrollHeight.value ?? el.scrollHeight
        const after = el.scrollHeight
        const delta = after - before
        if (delta > 0) {
          isProgrammaticScroll.value = true
          requestAnimationFrame(() => {
            // 向上滚动新增高度，展示新加载的顶部内容
            el.scrollBy({ top: -delta, behavior: 'smooth' })
            setTimeout(() => {
              isProgrammaticScroll.value = false
            }, 200)
          })
        } else {
          scrollToTop()
        }
      }
      // 解除触发锁，允许下一次触发
      loadMoreLock.value = false
      console.log('loadMoreLock released')
      // 开启顶部手势冷却期，避免同一次上滑连续触发
      topGestureCooldownUntil.value = Date.now() + TOP_GESTURE_COOLDOWN_MS
      console.log('top gesture cooldown started', {
        until: topGestureCooldownUntil.value,
        ms: TOP_GESTURE_COOLDOWN_MS,
      })
      // 重置记录
      preLoadScrollHeight.value = null
    }
  }
)
</script>

<style lang="scss" scoped>
// SASS变量定义
$primary-color: #6366f1;
$user-bg-color: #eef3fd;
$text-color: #333;
$text-light: #666;
$border-color: #e5e5e5;
$white: #ffffff;
$error-color: #e74c3c;

// 动画混入
@mixin transition($property: all, $duration: 0.2s) {
  transition: $property $duration;
}

@mixin flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

// 主容器
.chat-area {
  display: flex;
  flex-direction: column;
  width: min(778px, calc(100vw - 316px));
  background: #ffffff;
  border-radius: 16px;
  margin: 0 auto;
  padding: 20px;
  min-height: 0; // 确保flex子项能够正确收缩
}

// 欢迎信息样式
.welcome-info {
  @include flex-center;
  flex-direction: column;
  height: 100%;
  font-weight: 500;
  font-size: 24px;
  color: $text-color;

  .logo {
    width: 76px;
    margin-bottom: 16px;
  }
}

.messages-list {
  flex: 1;
  // 由外层 .chat-area-container 负责滚动，内层不再产生滚动
  overflow: visible;
  min-height: 0; // 确保flex子项能够正确收缩
}

// 顶部加载更多样式
.loading-more {
  position: sticky;
  top: 0;
  background: #ffffff;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 6px 0;
  z-index: 1;
}

.message-item {
  margin-bottom: 24px;
}

// 用户消息样式
.user-message {
  display: flex;
  justify-content: flex-end;
  align-items: flex-end;
  flex-direction: column;
  cursor: pointer;

  &:hover {
    .message-actions {
      opacity: 1;
    }
  }

  .message-content {
    flex: 1;
    max-width: 100%;
    word-wrap: break-word;
    word-break: break-word;
    overflow-wrap: break-word;
    justify-content: flex-end;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
  }

  .message-files {
    margin-bottom: 8px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .file-item {
    width: 150px;
    flex-shrink: 0;
    height: 57px;
    background: #ffffff;
    border-radius: 12px;
    border: 1px solid #eeeeee;
    display: flex;
    align-items: center;
    position: relative;
    cursor: pointer;
    transition: all 0.2s ease-in-out;

    &:hover {
      background-color: #f8f9fa;
      border-color: #d1d5db;
    }
  }

  .file-icon {
    width: 23px;
    height: 29px;
    margin-right: 10px;
    margin-left: 10px;
    color: #6b7280;

    svg {
      width: 100%;
      height: 100%;
    }
  }

  .file-info {
    flex: 1;
    min-width: 0;
  }

  .file-name {
    font-weight: 400;
    font-size: 14px;
    color: #111111;
    max-width: 100px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .file-details {
    margin-top: 7px;
    font-weight: 400;
    font-size: 12px;
    color: #999999;
    max-width: 100px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .message-text {
    background: $user-bg-color;
    border-radius: 12px 0px 12px 12px;
    padding: 12px 16px;
    font-size: 15px;
    line-height: 1.5;
    margin-bottom: 4px;
    word-wrap: break-word;
    word-break: break-word;
    overflow-wrap: break-word;
    white-space: pre-wrap;
    width: max-content;
    max-width: 100%;
  }

  .message-time {
    font-size: 12px;
    opacity: 0.8;
    text-align: right;
  }

  .message-actions {
    margin-top: 5px;
  }
}

// AI消息样式

.ai-message {
  display: flex;
  flex-direction: column;
  cursor: pointer;

  .message-actions {
    margin-top: 5px;
  }
}
.ai-message,
.loading-message {
  display: flex;
  align-items: flex-start;

  .message-content {
    flex: 1;
    max-width: 100%;
    word-wrap: break-word;
    word-break: break-word;
    overflow-wrap: break-word;
  }

  &:hover .message-actions {
    opacity: 1;
  }
}

.message-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  @include transition(opacity);
}

.action-btn {
  background: none;
  border: none;
  padding: 4px;
  cursor: pointer;
  border-radius: 4px;
  color: $text-light;
  @include transition;

  &:hover:not(.disabled) {
    background: #e5e5e5;
    color: $text-color;
  }

  &.liked {
    color: $error-color;
  }

  &.disabled {
    opacity: 0.4;
    cursor: not-allowed;

    &:hover {
      background: none;
      color: $text-light;
    }
  }

  svg {
    width: 16px;
    height: 16px;
  }
}

.message-text {
  font-size: 15px;
  line-height: 1.6;
  color: $text-color;
  margin-bottom: 8px;

  :deep(strong) {
    font-weight: 600;
  }

  :deep(em) {
    font-style: italic;
  }

  :deep(code) {
    background: #f1f1f1;
    padding: 2px 4px;
    border-radius: 3px;
    font-family: 'Courier New', monospace;
    font-size: 14px;
  }
}

.streaming-content {
  position: relative;
}

.cursor {
  animation: blink 1s infinite;
  color: $primary-color;
  font-weight: bold;
}

.message-time {
  font-size: 12px;
  color: $text-light;
}

// 加载动画
.loading-dots {
  display: flex;
  gap: 4px;
  align-items: center;
  padding: 8px 0;

  span {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: $primary-color;
    animation: loading 1.4s infinite ease-in-out;

    &:nth-child(1) {
      animation-delay: -0.32s;
    }

    &:nth-child(2) {
      animation-delay: -0.16s;
    }
  }
}

// 动画定义
@keyframes blink {
  0%,
  50% {
    opacity: 1;
  }

  51%,
  100% {
    opacity: 0;
  }
}

@keyframes loading {
  0%,
  80%,
  100% {
    transform: scale(0);
    opacity: 0.5;
  }

  40% {
    transform: scale(1);
    opacity: 1;
  }
}
@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

// 编辑相关样式
.edit-container {
  margin-top: 12px;
  width: 100%;
}

.edit-textarea {
  width: 100%;
  min-height: 80px;
  padding: 12px;
  border: 1px solid #e1e5e9;
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
  resize: vertical;
  outline: none;
  transition: border-color 0.2s ease;

  &:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
}

.edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
}

.edit-btn {
  padding: 6px 16px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &.cancel-btn {
    background: #f3f4f6;
    color: #6b7280;

    &:hover {
      background: #e5e7eb;
    }
  }

  &.save-btn {
    background: #3b82f6;
    color: white;

    &:hover {
      background: #2563eb;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .chat-area {
    width: 100%;
    padding: 16px;
    border-radius: 0;
    margin: 0;
  }

  .user-message .message-content,
  .ai-message .message-content {
    max-width: 100%;
  }

  .user-avatar,
  .ai-avatar {
    width: 32px;
    height: 32px;
  }

  .ai-logo {
    font-size: 12px;
  }

  .message-actions {
    opacity: 1;
  }

  .message-item {
    margin-bottom: 20px;
  }
}

@media (max-width: 480px) {
  .chat-area {
    padding: 12px;
  }

  .user-message .message-content,
  .ai-message .message-content {
    max-width: 95%;
    font-size: 15px;
    line-height: 1.5;
  }

  .message-text {
    font-size: 15px;
    line-height: 1.5;
  }

  .message-item {
    margin-bottom: 16px;
  }

  .messages-list {
    padding: 0;
  }

  .user-avatar,
  .ai-avatar {
    width: 28px;
    height: 28px;
  }

  .ai-logo {
    font-size: 10px;
  }

  // 优化文件显示
  .file-item {
    width: 100%;
    max-width: 200px;
    height: 50px;
  }

  .file-name {
    font-size: 13px;
    max-width: 120px;
  }

  // 优化操作按钮
  .message-actions {
    gap: 8px;

    .action-btn {
      width: 28px;
      height: 28px;

      svg {
        width: 14px;
        height: 14px;
      }
    }
  }

  // 优化编辑区域
  .edit-textarea {
    font-size: 15px;
    padding: 12px;
    min-height: 100px;
  }

  .edit-btn {
    padding: 8px 16px;
    font-size: 14px;
  }
}
</style>
