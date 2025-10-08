import { ref } from 'vue'
import type { ChatMessage, ChatFile } from '../types/chat'
import { chatApi } from '../services/chatApi'

export function useChat() {
  const messages = ref<ChatMessage[]>([])
  const isLoading = ref(false)
  const currentStreamingMessage = ref<ChatMessage | null>(null)
  const isConnected = ref(false)
  const error = ref<string | null>(null)

  // 添加用户消息
  const addUserMessage = (content: string, files?: ChatFile[]): ChatMessage => {
    const message: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content,
      timestamp: new Date(),
      files: files || [],
    }
    messages.value.push(message)
    return message
  }

  // 添加AI消息
  const addAIMessage = (content = ''): ChatMessage => {
    const message: ChatMessage = {
      id: Date.now().toString(),
      type: 'ai',
      content,
      timestamp: new Date(),
      streaming: true,
      isStreaming: true,
    }
    messages.value.push(message)
    currentStreamingMessage.value = message
    return message
  }

  // 更新流式消息内容
  const updateStreamingMessage = (content: string) => {
    if (currentStreamingMessage.value) {
      currentStreamingMessage.value.content += content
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

    // 添加用户消息
    addUserMessage(content, files)

    // 开始加载状态
    isLoading.value = true

    try {
      // 添加AI消息
      addAIMessage()
      isLoading.value = false

      // 使用chatApi发送消息（暂时忽略文件，后续可以扩展）
      await chatApi.sendMessage(content, (chunk: string) => {
        updateStreamingMessage(chunk)
      })

      // 完成流式响应
      completeStreamingMessage()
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

  return {
    messages,
    isLoading,
    isConnected,
    error,
    sendMessage,
    regenerateMessage,
    editMessage,
    clearMessages,
  }
}
