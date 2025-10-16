import { ref } from 'vue'
import type { ChatMessage, ChatFile } from '../types/chat'
import { sessionSse } from '../api/chat'
import { useChatStore } from '../stores/chat'

/**
 * useChat：封装聊天会话的状态与行为，包括：
 * - 发送消息（SSE 流式响应）、终止流式、错误处理
 * - 重新生成与编辑（以重新发送方式实现）
 * - 消息列表维护与插入排序
 */

/**
 * 创建聊天状态与操作。
 */
export function useChat() {
  const messages = ref<ChatMessage[]>([])
  /** SSE 未开始时的加载状态（控制 loading-message 显示） */
  const isLoading = ref(false)
  /** AI 正在响应或等待响应（控制“终止”按钮显示） */
  const isStreaming = ref(false)
  const currentStreamingMessage = ref<ChatMessage | null>(null)
  const isConnected = ref(false)
  const error = ref<string | null>(null)
  const abortController = ref<AbortController | null>(null)
  const currentUserMessageId = ref<string | null>(null)

  /**
   * 通用的消息插入函数，按时间戳升序插入，避免打乱顺序。
   */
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

  /**
   * 添加用户消息。
   * @param content 文本内容
   * @param files 附件列表（可选）
   * @param timestamp 指定时间（默认当前）
   */
  const addUserMessage = (
    content: string,
    files?: ChatFile[],
    timestamp?: Date
  ): ChatMessage => {
    const chatFiles: ChatFile[] = files || []

    const message: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content,
      timestamp: timestamp || new Date(),
      files: chatFiles,
    }
    insertMessageByTimestamp(message)
    return message
  }

  /**
   * 添加 AI 消息（初始为流式状态）。
   */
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

  /**
   * 更新当前流式消息的内容（累积 chunk）。
   */
  const updateStreamingMessage = (chunk: string) => {
    if (currentStreamingMessage.value) {
      // 累积流式响应内容
      currentStreamingMessage.value.content += chunk
      // 确保消息保持流式状态
      currentStreamingMessage.value.isStreaming = true
      currentStreamingMessage.value.streaming = true
    }
  }

  /**
   * 完成当前流式消息（结束 streaming 标记）。
   */
  const completeStreamingMessage = () => {
    if (currentStreamingMessage.value) {
      currentStreamingMessage.value.streaming = false
      currentStreamingMessage.value.isStreaming = false
      currentStreamingMessage.value = null
    }
  }

  /**
   * 发送消息并处理 SSE 流式响应与附件回显，包含错误与中断处理。
   * @param content 文本内容
   * @param files 附件列表
   */
  const sendMessage = async (
    content: string,
    files?: ChatFile[],
    think: number = 0
  ) => {
    if (!content.trim()) return

    const chatStore = useChatStore()

    // 添加用户消息
    const userMessage = addUserMessage(content, files)
    currentUserMessageId.value = userMessage.id

    // 创建新的 AbortController
    abortController.value = new AbortController()

    // 开始加载和流式状态
    isLoading.value = true
    isStreaming.value = true

    try {
      // 使用 sessionSse API 发送消息
      await sessionSse(
        {
          message: content,
          model_id: chatStore.selectedModel?.id,
          session_id: chatStore.currentSession?.id as number,
          file: files
            ? files.map(f => ({
                name: f.original_name || f.saved_name,
                path: f.save_path,
                content_type: f.content_type,
                size: f.file_size,
              }))
            : undefined,
          think,
        },
        {
          // onMessage 回调 - 处理流式响应
          onMessage: (chunk: string) => {
            console.log('SSE 流式响应:', chunk)
            // 如果是第一个响应块，先添加AI消息并停止加载状态
            if (!currentStreamingMessage.value) {
              addAIMessage()
              isLoading.value = false // 收到第一个响应时立即隐藏 loading-message
              // isStreaming 保持 true，继续显示终止按钮
            }
            updateStreamingMessage(chunk)
          },
          // onInfo 回调 - 处理附件回显（来自后端 sseinfo）
          onInfo: info => {
            if (info?.file && currentUserMessageId.value) {
              const msg = messages.value.find(
                m => m.id === currentUserMessageId.value
              )
              if (msg) {
                // 将后端文件结构映射为 ChatFile
                const mapped: ChatFile[] = info.file.map(f => ({
                  id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                  original_name: f.name,
                  saved_name: f.name,
                  save_path: f.path,
                  file_size: f.size,
                  content_type: f.content_type,
                }))
                msg.files = mapped
              }
            }
          },
          // onComplete 回调 - 完成流式响应
          onComplete: () => {
            completeStreamingMessage()
            isLoading.value = false
            isStreaming.value = false // AI回复完成，隐藏终止按钮
            abortController.value = null
            currentUserMessageId.value = null
          },
          // onError 回调 - 处理错误
          onError: (error: Error) => {
            console.error('SSE 发送消息失败:', error)
            isLoading.value = false
            isStreaming.value = false // 出错时也要隐藏终止按钮
            abortController.value = null
            currentUserMessageId.value = null

            // 检查是否是用户主动中断
            if (error.name === 'AbortError') {
              // 用户主动中断，不显示错误消息
              if (currentStreamingMessage.value) {
                completeStreamingMessage()
              }
              return
            }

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
          // 传递 AbortSignal
          signal: abortController.value.signal,
        }
      )
    } catch (err) {
      console.error('发送消息失败:', err)
      isLoading.value = false
      isStreaming.value = false
      abortController.value = null
      currentUserMessageId.value = null

      // 添加错误消息
      addAIMessage('抱歉，发生了错误，请稍后重试。')
      completeStreamingMessage()
    }
  }

  /**
   * 重新生成指定 AI 消息：找到其前一条用户消息并重新发送。
   */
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

  /**
   * 编辑用户消息（以重新发送方式实现），保留原有附件。
   */
  const editMessage = async (messageId: string, newContent: string) => {
    const messageIndex = messages.value.findIndex(m => m.id === messageId)
    if (messageIndex === -1) return

    const message = messages.value[messageIndex]
    if (message.type !== 'user') return

    // 保留原有的文件附件信息
    const originalFiles = message.files || []

    // 发送新消息，带上原有的文件信息
    await sendMessage(newContent, originalFiles)
  }

  /**
   * 清空聊天记录与状态。
   */
  const clearMessages = () => {
    messages.value = []
    currentStreamingMessage.value = null
  }

  /**
   * 设置消息列表（直接替换）。
   */
  const setMessages = (newMessages: ChatMessage[]) => {
    messages.value = newMessages
    currentStreamingMessage.value = null
  }

  /**
   * 停止当前流式响应：中断请求并处理已有/未开始响应两种情况。
   */
  const stopMessage = () => {
    if (abortController.value) {
      // 中断请求，AbortError 会在 API 层面被正确处理
      abortController.value.abort()
      abortController.value = null
      isLoading.value = false

      // 判断是否已经收到AI响应内容
      if (currentStreamingMessage.value) {
        // 已经开始接收AI响应，标记为终止但保留消息
        currentStreamingMessage.value.terminated = true
        currentStreamingMessage.value.streaming = false
        currentStreamingMessage.value.isStreaming = false
        currentStreamingMessage.value = null
      } else if (currentUserMessageId.value) {
        // 还未收到AI响应，删除用户消息
        const userMessageIndex = messages.value.findIndex(
          msg => msg.id === currentUserMessageId.value
        )
        if (userMessageIndex !== -1) {
          messages.value.splice(userMessageIndex, 1)
        }
      }

      // 清理当前用户消息ID
      currentUserMessageId.value = null
    }
  }

  return {
    /** 消息列表 */
    messages,
    /** 是否处于请求中（SSE未开始） */
    isLoading,
    /** 是否处于流式响应中（显示终止按钮） */
    isStreaming,
    /** SSE 连接是否成功（预留状态） */
    isConnected,
    /** 错误信息（预留状态） */
    error,
    /** 发送消息 */
    sendMessage,
    /** 重新生成 AI 消息 */
    regenerateMessage,
    /** 编辑用户消息并重新发送 */
    editMessage,
    /** 清空消息列表 */
    clearMessages,
    /** 设置消息列表 */
    setMessages,
    /** 终止当前流式响应 */
    stopMessage,
  }
}
