import { ref } from 'vue'
import type { ChatMessage, ChatFile } from '../types/chat'
import { sessionSse } from '../api/chat'
import { useChatStore } from '../stores/chat'

export function useChat() {
  const messages = ref<ChatMessage[]>([])
  const isLoading = ref(false)
  const currentStreamingMessage = ref<ChatMessage | null>(null)
  const isConnected = ref(false)
  const error = ref<string | null>(null)

  // 通用的消息插入函数，按时间戳排序插入
  const insertMessageByTimestamp = (message: ChatMessage) => {
    const messageList = messages.value
    const messageTime = message.timestamp.getTime()

    // 找到正确的插入位置（按时间戳升序）
    let insertIndex = messageList.length
    for (let i = messageList.length - 1; i >= 0; i--) {
      if (messageList[i].timestamp.getTime() <= messageTime) {
        insertIndex = i + 1
        break
      }
    }

    // 如果是插入到末尾，直接 push（性能优化）
    if (insertIndex === messageList.length) {
      messageList.push(message)
    } else {
      // 否则在指定位置插入
      messageList.splice(insertIndex, 0, message)
    }
  }

  // 添加用户消息
  const addUserMessage = (
    content: string,
    files?: ChatFile[],
    timestamp?: Date
  ): ChatMessage => {
    const message: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content,
      timestamp: timestamp || new Date(),
      files: files || [],
    }
    insertMessageByTimestamp(message)
    return message
  }

  // 添加AI消息
  const addAIMessage = (content = '', timestamp?: Date): ChatMessage => {
    const message: ChatMessage = {
      id: Date.now().toString(),
      type: 'ai',
      content,
      timestamp: timestamp || new Date(),
      streaming: true,
      isStreaming: true,
    }
    insertMessageByTimestamp(message)
    currentStreamingMessage.value = message
    return message
  }

  // 更新流式消息内容
  const updateStreamingMessage = (chunk: string) => {
    if (currentStreamingMessage.value) {
      // 累积流式响应内容
      currentStreamingMessage.value.content += chunk
      // 确保消息保持流式状态
      currentStreamingMessage.value.isStreaming = true
      currentStreamingMessage.value.streaming = true
    }
  }

  // 完成流式消息
  const completeStreamingMessage = () => {
    if (currentStreamingMessage.value) {
      currentStreamingMessage.value.streaming = false
      currentStreamingMessage.value.isStreaming = false
      currentStreamingMessage.value = null
    }
  }

  // 发送消息
  const sendMessage = async (content: string, files?: ChatFile[]) => {
    if (!content.trim()) return

    const chatStore = useChatStore()

    // 添加用户消息
    addUserMessage(content, files)

    // 开始加载状态
    isLoading.value = true

    try {
      // 添加AI消息
      addAIMessage()
      isLoading.value = false

      // 使用 sessionSse API 发送消息
      await sessionSse(
        {
          message: content,
          model_id: chatStore.selectedModel?.id,
          session_id: chatStore.currentSession?.id as number,
          file: [],
        },
        {
          // onMessage 回调 - 处理流式响应
          onMessage: (chunk: string) => {
            console.log('SSE 流式响应:', chunk)
            updateStreamingMessage(chunk)
          },
          // onComplete 回调 - 完成流式响应
          onComplete: () => {
            console.log('SSE 流式响应完成')
            completeStreamingMessage()
          },
          // onError 回调 - 处理错误
          onError: (error: Error) => {
            console.error('SSE 发送消息失败:', error)
            isLoading.value = false

            // 添加错误消息
            if (currentStreamingMessage.value) {
              currentStreamingMessage.value.content =
                '抱歉，发生了错误，请稍后重试。'
              completeStreamingMessage()
            } else {
              addAIMessage('抱歉，发生了错误，请稍后重试。')
              completeStreamingMessage()
            }
          },
        }
      )
    } catch (err) {
      console.error('发送消息失败:', err)
      isLoading.value = false

      // 添加错误消息
      addAIMessage('抱歉，发生了错误，请稍后重试。')
      completeStreamingMessage()
    }
  }

  // 重新生成消息
  const regenerateMessage = async (message: ChatMessage) => {
    if (message.type !== 'ai') return

    // 找到对应的用户消息
    const messageIndex = messages.value.findIndex(m => m.id === message.id)
    if (messageIndex === -1) return

    // 找到前一条用户消息
    let userMessage = ''
    for (let i = messageIndex - 1; i >= 0; i--) {
      if (messages.value[i].type === 'user') {
        userMessage = messages.value[i].content
        break
      }
    }

    if (userMessage) {
      // 删除当前AI消息
      messages.value.splice(messageIndex, 1)

      // 重新发送
      await sendMessage(userMessage)
    }
  }

  // 编辑消息
  const editMessage = async (messageId: string, newContent: string) => {
    const messageIndex = messages.value.findIndex(m => m.id === messageId)
    if (messageIndex === -1) return

    const message = messages.value[messageIndex]
    if (message.type !== 'user') return

    // 更新消息内容
    message.content = newContent
    message.timestamp = new Date()

    // 删除该消息之后的所有消息（包括AI回复）
    messages.value.splice(messageIndex + 1)

    // 重新发送编辑后的消息
    await sendMessage(newContent, message.files)
  }

  // 清空聊天记录
  const clearMessages = () => {
    messages.value = []
    currentStreamingMessage.value = null
  }

  // 设置消息列表
  const setMessages = (newMessages: ChatMessage[]) => {
    messages.value = newMessages
    currentStreamingMessage.value = null
  }

  return {
    messages,
    isLoading,
    isConnected,
    error,
    sendMessage,
    regenerateMessage,
    editMessage,
    clearMessages,
    setMessages,
  }
}
