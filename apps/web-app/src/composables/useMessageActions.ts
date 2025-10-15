import { ref, type Ref, nextTick } from 'vue'
import type { ChatMessage } from '@/types/chat'
import { ElMessage } from 'element-plus'

/**
 * useMessageActions 组合式函数与相关选项。
 *
 * 功能概述：
 * - 封装消息复制、编辑（开始/取消/保存）与键盘交互。
 * - 控制操作按钮显示逻辑（AI 思考态、全局 loading、延迟显示）。
 * - 提供点赞与重新生成的 API（仅针对 AI 消息）。
 */

export interface MessageActionsOptions {
  /** 当前会话的消息列表 */
  messages: Ref<ChatMessage[]>
  /** 编辑文本域的引用，用于自动聚焦 */
  editTextareaRef?: Ref<HTMLTextAreaElement | undefined>
  /** 保存编辑内容的回调（由外层处理持久化/状态更新） */
  onEditMessage: (messageId: string, newContent: string) => void
  /** 全局 loading 状态（影响操作按钮是否全局隐藏） */
  isLoading?: Ref<boolean>
  /** 操作按钮延迟显示时间，单位 ms（默认 500ms） */
  actionsDelayMs?: number
  /** 重新生成回调，仅针对 AI 消息 */
  onRegenerate?: (message: ChatMessage) => void
}

/**
 * 封装消息交互与显示控制的组合式函数。
 * @param options 见 MessageActionsOptions
 */
export function useMessageActions(options: MessageActionsOptions) {
  const editingMessageId = ref<string | null>(null)
  const editingContent = ref('')
  const delayedShowActions = ref(new Map<string, boolean>())
  const ACTIONS_DELAY_MS = options.actionsDelayMs ?? 500

  /**
   * 提取 AI 消息的主要内容：去除 <think>...</think> 思考块。
   */
  const extractMainContent = (content: string): string => {
    if (!content.includes('<think>')) return content
    const hasThinkStart = content.includes('<think>')
    const hasThinkEnd = content.includes('</think>')
    if (hasThinkStart && hasThinkEnd) {
      return content.replace(/<think>[\s\S]*?<\/think>/, '').trim()
    } else if (hasThinkStart && !hasThinkEnd) {
      const thinkStartIndex = content.indexOf('<think>')
      return content.substring(0, thinkStartIndex).trim()
    }
    return content
  }

  /**
   * 复制消息内容到剪贴板（AI 消息会剔除思考块）。
   * @param message 目标消息
   */
  const copyMessage = async (message: ChatMessage) => {
    try {
      let contentToCopy = message.content
      if (message.type === 'ai') {
        contentToCopy = extractMainContent(message.content)
      }
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(contentToCopy)
        ElMessage.success('复制成功')
      } else {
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

  /**
   * 开始编辑指定消息，并在下一帧聚焦编辑文本域。
   * @param message 待编辑消息
   */
  const startEdit = (message: ChatMessage) => {
    editingMessageId.value = message.id
    editingContent.value = ''
    nextTick(() => {
      const el = options.editTextareaRef?.value
      if (el) el.focus()
    })
  }

  /**
   * 取消编辑并清空临时内容。
   */
  const cancelEdit = () => {
    editingMessageId.value = null
    editingContent.value = ''
  }

  /**
   * 保存编辑内容（非空时调用外层回调），并退出编辑态。
   * @param message 被编辑的消息
   */
  const saveEdit = (message: ChatMessage) => {
    if (editingContent.value.trim()) {
      options.onEditMessage(message.id, editingContent.value.trim())
    }
    editingMessageId.value = null
    editingContent.value = ''
  }

  /**
   * 编辑的键盘交互：Enter 提交（不带 Shift），Esc 取消。
   * @param event 键盘事件
   */
  const handleEditKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      const message = options.messages.value.find(
        m => m.id === editingMessageId.value
      )
      if (message) {
        saveEdit(message)
      }
    } else if (event.key === 'Escape') {
      event.preventDefault()
      cancelEdit()
    }
  }

  /**
   * 点赞切换（仅 AI 消息），直接变更 message.liked。
   * @param message 目标消息
   */
  const toggleLike = (message: ChatMessage) => {
    if (message.type !== 'ai') return
    message.liked = !message.liked
  }

  /**
   * 触发重新生成（仅 AI 消息），调用外层 onRegenerate。
   * @param message 目标消息
   */
  const regenerateMessage = (message: ChatMessage) => {
    if (message.type !== 'ai') return
    options.onRegenerate?.(message)
  }

  /**
   * 解析 AI 思考态：检测 <think> 标签并判断是否有主体内容。
   */
  const checkAIThinkingState = (content: string) => {
    const hasThinkStart = content.includes('<think>')
    const hasThinkEnd = content.includes('</think>')

    if (hasThinkStart && !hasThinkEnd) {
      return { isThinking: true, hasMainContent: false }
    }

    if (hasThinkStart && hasThinkEnd) {
      const mainContent = content.replace(/<think>[\s\S]*?<\/think>/, '').trim()
      return { isThinking: false, hasMainContent: !!mainContent }
    }

    return { isThinking: false, hasMainContent: true }
  }

  /**
   * 是否需要在全局层面隐藏操作按钮（loading/AI 最后一条消息思考中等）。
   */
  const shouldHideActionsGlobally = () => {
    if (options.isLoading?.value) return true

    const msgs = options.messages.value
    const lastMessage = msgs[msgs.length - 1]
    if (!lastMessage || lastMessage.type !== 'ai') return false

    if (lastMessage.terminated) {
      const { hasMainContent } = checkAIThinkingState(lastMessage.content)
      return !hasMainContent
    }

    if (lastMessage.isStreaming || lastMessage.streaming) return true

    const { isThinking, hasMainContent } = checkAIThinkingState(
      lastMessage.content
    )
    return isThinking || !hasMainContent
  }

  /**
   * 判定消息是否已完成（AI 消息不在流式输出时视为完成）。
   */
  const isMessageCompleted = (message: ChatMessage): boolean => {
    if (message.type === 'user') return true
    if (message.type === 'ai') return !message.isStreaming && !message.streaming
    return true
  }

  /**
   * 对最后一条消息启用延迟显示，避免闪烁。
   * @param message 目标消息
   */
  const handleDelayedShow = (message: ChatMessage): boolean => {
    const messageId = message.id
    if (!isMessageCompleted(message)) return false

    if (delayedShowActions.value.has(messageId)) {
      return delayedShowActions.value.get(messageId) || false
    }

    setTimeout(() => {
      delayedShowActions.value.set(messageId, true)
    }, ACTIONS_DELAY_MS)

    return false
  }

  /**
   * 是否显示某条消息的操作按钮（结合全局、最后一条消息与延迟逻辑）。
   * @param message 目标消息
   */
  const shouldShowActions = (message: ChatMessage): boolean => {
    if (shouldHideActionsGlobally()) return false

    const msgs = options.messages.value
    const lastMessage = msgs[msgs.length - 1]
    const isLastMessage = lastMessage?.id === message.id

    if (message.type === 'user') {
      if (isLastMessage) return handleDelayedShow(message)
      return true
    }

    if (message.type === 'ai') {
      if (isLastMessage) return handleDelayedShow(message)
      return true
    }

    return true
  }

  return {
    editingMessageId,
    editingContent,
    copyMessage,
    startEdit,
    cancelEdit,
    saveEdit,
    handleEditKeydown,
    shouldShowActions,
    toggleLike,
    regenerateMessage,
  }
}

export default useMessageActions
