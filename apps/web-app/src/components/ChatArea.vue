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
import { ref, onMounted, onUnmounted, toRef } from 'vue'
import type { LoadMoreMode } from '@/types/chat'
import { useUpwardLoadMore } from '@/composables/useUpwardLoadMore'
import { useAutoScrollDown } from '@/composables/useAutoScrollDown'
import { useMessageActions } from '@/composables/useMessageActions'
import MarkdownContent from './MarkdownContent.vue'

import { type ChatMessage } from '../types/chat'

interface Props {
  messages: ChatMessage[]
  isLoading?: boolean
  isLoadingMore?: boolean
  hasMore?: boolean
  loadMoreMode?: LoadMoreMode
}

const props = withDefaults(defineProps<Props>(), {
  isLoading: false,
  isLoadingMore: false,
  hasMore: true,
  loadMoreMode: 'reveal' as LoadMoreMode,
})

const emit = defineEmits<{
  regenerate: [message: ChatMessage]
  editMessage: [messageId: string, newContent: string]
  loadMore: []
}>()

const messagesContainer = ref<HTMLElement>()
// 外层滚动容器（.chat-area-container），用于扩大滚动触发区域
const scrollEl = ref<HTMLElement | null>(null)
const editTextarea = ref<HTMLTextAreaElement>()

// 编辑与复制等交互由组合式函数提供
const {
  editingMessageId,
  editingContent,
  copyMessage,
  cancelEdit,
  saveEdit,
  handleEditKeydown,
  shouldShowActions,
} = useMessageActions({
  messages: toRef(props, 'messages'),
  editTextareaRef: editTextarea,
  isLoading: toRef(props, 'isLoading'),
  onEditMessage: (messageId: string, newContent: string) =>
    emit('editMessage', messageId, newContent),
  onRegenerate: (message: ChatMessage) => emit('regenerate', message),
})

// 抑制“向上加载更多”的自动下滚（供两个组合式函数共享）
const suppressAutoScrollByLoadMore = ref(false)

// 自动下滚与初始窗口期由组合式函数管理
const {
  attach: attachAutoScroll,
  detach: detachAutoScroll,
  scrollToBottom,
  scrollToTop,
  programmaticScroll,
  initialAutoScrollRef,
  suspendAutoScroll,
} = useAutoScrollDown(scrollEl, messagesContainer, {
  messages: toRef(props, 'messages'),
  isLoading: toRef(props, 'isLoading'),
  suppressAutoScrollByLoadMore,
  initialWindowMs: 800,
})
// 上拉手势与近顶部检测由组合式函数管理
const { attach: attachUpward, detach: detachUpward } = useUpwardLoadMore(
  scrollEl,
  {
    hasMore: toRef(props, 'hasMore'),
    isLoading: toRef(props, 'isLoading'),
    isLoadingMore: toRef(props, 'isLoadingMore'),
    loadMoreMode: toRef(props, 'loadMoreMode'),
    onLoadMore: () => emit('loadMore'),
    programmaticScroll,
    suppressAutoScrollByLoadMore,
    ignoreDuringInitialAutoScroll: initialAutoScrollRef,
    nearTopPx: 100,
    wheelEndMs: 250,
    topGestureCooldownMs: 800,
  }
)

// 格式化文件大小
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 处理思考过程切换
const handleThinkingToggle = (_isExpanded: boolean) => {
  // 暂停自动下滚，避免 UI 交互中视口跳动
  suspendAutoScroll(500)
}

onMounted(() => {
  if (messagesContainer.value) {
    const outer = messagesContainer.value.closest(
      '.chat-area-container'
    ) as HTMLElement | null
    scrollEl.value = outer || messagesContainer.value
    // 使用组合式函数挂载事件
    attachAutoScroll()
    attachUpward()
  }
  scrollToBottom()
})

onUnmounted(() => {
  detachAutoScroll()
  detachUpward()
})

// 暴露滚动方法给父组件
defineExpose({
  scrollToBottom,
  scrollToTop,
})

// 加载更多完成后的滚动补偿与冷却由组合式函数处理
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
