<template>
  <div class="chat-message" :class="messageClass">
    <!-- 用户消息 -->
    <div v-if="message.type === 'user'" class="user-message">
      <div class="message-content">
        <div class="message-text">{{ message.content }}</div>
        <div class="message-time">{{ formatTime(message.timestamp) }}</div>
      </div>
      <div class="user-avatar">
        <n-icon :component="PersonIcon" />
      </div>
    </div>

    <!-- AI消息 -->
    <div v-else class="ai-message">
      <div class="ai-avatar">
        <div class="ai-logo">N</div>
      </div>
      <div class="message-content">
        <div class="ai-header">
          <span class="ai-name">Nami</span>
          <div class="message-actions">
            <n-button text size="small" @click="copyMessage">
              <template #icon>
                <n-icon :component="CopyIcon" />
              </template>
            </n-button>
            <n-button text size="small" @click="regenerateMessage">
              <template #icon>
                <n-icon :component="RefreshIcon" />
              </template>
            </n-button>
            <n-button text size="small" @click="likeMessage">
              <template #icon>
                <n-icon :component="liked ? HeartIcon : HeartOutlineIcon" />
              </template>
            </n-button>
          </div>
        </div>
        <div class="message-text" v-html="formattedContent"></div>
        <div class="message-time">{{ formatTime(message.timestamp) }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { NButton, NIcon, useMessage } from 'naive-ui'
import {
  PersonOutline as PersonIcon,
  CopyOutline as CopyIcon,
  RefreshOutline as RefreshIcon,
  HeartOutline as HeartOutlineIcon,
  Heart as HeartIcon,
} from '@vicons/ionicons5'

interface Message {
  id: number
  type: 'user' | 'ai'
  content: string
  timestamp: Date
}

const props = defineProps<{
  message: Message
}>()

const messageApi = useMessage()
const liked = ref(false)

const messageClass = computed(() => ({
  'user-type': props.message.type === 'user',
  'ai-type': props.message.type === 'ai',
}))

const formattedContent = computed(() => {
  // 简单的文本格式化，可以根据需要扩展
  return props.message.content
    .replace(/\n/g, '<br>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
})

const formatTime = (timestamp: Date) => {
  return timestamp.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

const copyMessage = async () => {
  try {
    await navigator.clipboard.writeText(props.message.content)
    messageApi.success('已复制到剪贴板')
  } catch (err) {
    messageApi.error('复制失败')
  }
}

const regenerateMessage = () => {
  messageApi.info('重新生成回答')
  // 这里可以触发重新生成逻辑
}

const likeMessage = () => {
  liked.value = !liked.value
  messageApi.success(liked.value ? '已点赞' : '已取消点赞')
}
</script>

<style scoped>
.chat-message {
  margin-bottom: 24px;
}

/* 用户消息样式 */
.user-message {
  display: flex;
  justify-content: flex-end;
  align-items: flex-start;
  gap: 12px;
}

.user-message .message-content {
  max-width: 70%;
  background: #6366f1;
  color: white;
  padding: 12px 16px;
  border-radius: 16px 16px 4px 16px;
  position: relative;
}

.user-message .message-text {
  font-size: 15px;
  line-height: 1.5;
  margin-bottom: 4px;
}

.user-message .message-time {
  font-size: 12px;
  opacity: 0.8;
  text-align: right;
}

.user-avatar {
  width: 36px;
  height: 36px;
  background: #e5e5e5;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  flex-shrink: 0;
}

/* AI消息样式 */
.ai-message {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.ai-avatar {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ai-logo {
  color: white;
  font-weight: 700;
  font-size: 16px;
}

.ai-message .message-content {
  flex: 1;
  max-width: 70%;
  background: #f8f9fa;
  padding: 16px;
  border-radius: 4px 16px 16px 16px;
  border: 1px solid #e5e5e5;
}

.ai-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.ai-name {
  font-weight: 600;
  color: #6366f1;
  font-size: 14px;
}

.message-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s;
}

.ai-message:hover .message-actions {
  opacity: 1;
}

.ai-message .message-text {
  font-size: 15px;
  line-height: 1.6;
  color: #333;
  margin-bottom: 8px;
}

.ai-message .message-text :deep(strong) {
  font-weight: 600;
}

.ai-message .message-text :deep(em) {
  font-style: italic;
}

.ai-message .message-time {
  font-size: 12px;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .user-message .message-content,
  .ai-message .message-content {
    max-width: 85%;
  }

  .user-avatar,
  .ai-avatar {
    width: 32px;
    height: 32px;
  }

  .ai-logo {
    font-size: 14px;
  }

  .message-actions {
    opacity: 1;
  }
}

@media (max-width: 480px) {
  .user-message .message-content,
  .ai-message .message-content {
    max-width: 90%;
    padding: 10px 12px;
  }

  .user-message .message-text,
  .ai-message .message-text {
    font-size: 14px;
  }

  .chat-message {
    margin-bottom: 16px;
  }
}
</style>
