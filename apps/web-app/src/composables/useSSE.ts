import { ref, onUnmounted } from 'vue'

export interface SSEMessage {
  id: string
  content: string
  type: 'delta' | 'complete' | 'error'
  timestamp: Date
}

export interface SSEOptions {
  url: string
  onMessage?: (message: SSEMessage) => void
  onError?: (error: Event) => void
  onOpen?: () => void
  onClose?: () => void
}

export function useSSE() {
  const isConnected = ref(false)
  const isConnecting = ref(false)
  const error = ref<string | null>(null)
  let eventSource: EventSource | null = null

  const connect = (options: SSEOptions) => {
    if (eventSource) {
      disconnect()
    }

    isConnecting.value = true
    error.value = null

    try {
      eventSource = new EventSource(options.url)

      eventSource.onopen = () => {
        isConnected.value = true
        isConnecting.value = false
        options.onOpen?.()
      }

      eventSource.onmessage = event => {
        try {
          const data = JSON.parse(event.data)
          const message: SSEMessage = {
            id: data.id || Date.now().toString(),
            content: data.content || data.delta || '',
            type: data.type || 'delta',
            timestamp: new Date(),
          }
          options.onMessage?.(message)
        } catch (err) {
          console.error('解析SSE消息失败:', err)
        }
      }

      eventSource.onerror = event => {
        isConnected.value = false
        isConnecting.value = false
        error.value = '连接错误'
        options.onError?.(event)
      }

      eventSource.addEventListener('close', () => {
        isConnected.value = false
        isConnecting.value = false
        options.onClose?.()
      })
    } catch (err) {
      isConnecting.value = false
      error.value = '连接失败'
      console.error('SSE连接失败:', err)
    }
  }

  const disconnect = () => {
    if (eventSource) {
      eventSource.close()
      eventSource = null
    }
    isConnected.value = false
    isConnecting.value = false
    error.value = null
  }

  const sendMessage = async (message: string, model = 'gpt-4o') => {
    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          model,
          stream: true,
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      // 获取流式响应的URL或直接处理流
      const reader = response.body?.getReader()
      if (reader) {
        return reader
      }
    } catch (err) {
      console.error('发送消息失败:', err)
      throw err
    }
  }

  onUnmounted(() => {
    disconnect()
  })

  return {
    isConnected,
    isConnecting,
    error,
    connect,
    disconnect,
    sendMessage,
  }
}
