import type { StreamingResponse } from '../types/chat'

export class ChatApiService {
  private baseUrl = 'http://localhost:3001' // 假设后端运行在3001端口

  async sendMessage(
    _message: string,
    onChunk?: (chunk: string) => void
  ): Promise<string> {
    // 模拟SSE流式响应
    return new Promise(resolve => {
      const mockResponses = [
        '你好！',
        '我是一个AI助手，',
        '很高兴为你服务。',
        '有什么我可以帮助你的吗？',
      ]

      let fullResponse = ''
      let index = 0

      const interval = setInterval(() => {
        if (index < mockResponses.length) {
          const chunk = mockResponses[index]
          fullResponse += chunk
          onChunk?.(chunk)
          index++
        } else {
          clearInterval(interval)
          resolve(fullResponse)
        }
      }, 500)
    })
  }

  async sendMessageWithSSE(
    message: string
  ): Promise<ReadableStream<Uint8Array>> {
    // 实际的SSE实现（当后端可用时）
    try {
      const response = await fetch(`${this.baseUrl}/api/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      if (!response.body) {
        throw new Error('Response body is null')
      }

      return response.body
    } catch (error) {
      console.warn('SSE endpoint not available, using mock response:', error)
      // 返回模拟的流
      return this.createMockStream()
    }
  }

  private createMockStream(): ReadableStream<Uint8Array> {
    const mockResponses = [
      '你好！',
      '我是一个AI助手，',
      '很高兴为你服务。',
      '有什么我可以帮助你的吗？',
    ]

    let index = 0

    return new ReadableStream({
      start(controller) {
        const interval = setInterval(() => {
          if (index < mockResponses.length) {
            const chunk = mockResponses[index]
            const data = `data: ${JSON.stringify({
              content: chunk,
              type: 'delta',
              id: Date.now().toString(),
              timestamp: new Date(),
            })}\n\n`
            controller.enqueue(new TextEncoder().encode(data))
            index++
          } else {
            controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'))
            controller.close()
            clearInterval(interval)
          }
        }, 500)
      },
    })
  }

  parseSSEChunk(chunk: string): StreamingResponse | null {
    const lines = chunk.split('\n')
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6)
        if (data === '[DONE]') {
          return {
            type: 'complete',
            content: '',
            id: '',
            timestamp: new Date(),
          }
        }
        try {
          return JSON.parse(data) as StreamingResponse
        } catch (error) {
          console.warn('Failed to parse SSE data:', error)
        }
      }
    }
    return null
  }
}

export const chatApi = new ChatApiService()
