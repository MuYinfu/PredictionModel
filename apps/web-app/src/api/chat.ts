import http from '@/utils/http'
import { localStorage } from '@ai/cache'
import {
  SessionListResponse,
  ModelListResponse,
  SessionAddResponse,
  SessionInfoResponse,
  SessionInfoParams,
} from '@/types/chat.ts'

// 获取会话列表
export const sessionList = (): Promise<SessionListResponse> => {
  return http.get('/user/session/list')
}

// 获取模型列表
export const modelList = (): Promise<ModelListResponse> => {
  return http.get('/user/model/list')
}

// 获取会话详情（游标分页）
export const sessionInfo = (
  params: SessionInfoParams
): Promise<SessionInfoResponse> => {
  const queryParams = new URLSearchParams()
  queryParams.append('session_id', params.session_id.toString())
  if (params.id !== undefined) {
    queryParams.append('id', params.id.toString())
  }
  if (params.num !== undefined) {
    queryParams.append('num', params.num.toString())
  }

  return http.get(`/user/session/info?${queryParams.toString()}`)
}

export interface SessionSseOptions {
  onMessage?: (content: string) => void
  // 新增：用于接收后端 sseinfo 信息（包括文件回显）
  onInfo?: (info: {
    file?: { name: string; path: string; content_type: string; size: number }[]
  }) => void
  onComplete?: () => void
  onError?: (error: Error) => void
  signal?: AbortSignal
}

/**
 * SSE 流式聊天接口
 * 基于项目的 HTTP 封装，复用认证和配置逻辑
 */
export async function sessionSse(
  params: {
    message: string
    model_id?: number
    session_id: number

    file?: { name: string; path: string; content_type: string; size: number }[]
    think?: number
  },
  options: SessionSseOptions = {}
): Promise<void> {
  const { onMessage, onInfo, onComplete, onError, signal } = options

  try {
    // 获取基础配置和 token（复用 HTTP 封装的逻辑）
    const token = localStorage.get('token')
    const baseURL = import.meta.env.VITE_API_BASE_URL || ''

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    const response = await fetch(`${baseURL}/user/sse`, {
      method: 'POST',
      headers,
      body: JSON.stringify(params),
      signal,
    })

    if (!response.ok) {
      // 复用 HTTP 封装的错误处理逻辑
      if (response.status === 401) {
        localStorage.remove('token')
        // 可以触发重定向到登录页
        window.location.href = '/login'
        return
      }
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const reader = response.body?.getReader()
    const decoder = new TextDecoder()

    if (!reader) {
      throw new Error('Response body is not readable')
    }

    // eslint-disable-next-line no-constant-condition
    while (true) {
      const { done, value } = await reader.read()

      if (done) {
        onComplete?.()
        break
      }

      const chunk = decoder.decode(value, { stream: true })
      const lines = chunk.split('\n')

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6))
            if (data.content) {
              onMessage?.(data.content)
            }
            // 解析 sseinfo 并透传文件回显信息
            if (data.sseinfo && Array.isArray(data.sseinfo.file)) {
              onInfo?.({ file: data.sseinfo.file })
            }
          } catch {
            console.warn('Failed to parse SSE data:', line)
          }
        }
      }
    }
  } catch (error) {
    // 检查是否是用户主动中断的 AbortError
    if (error instanceof Error && error.name === 'AbortError') {
      // 用户主动中断，调用 onComplete 而不是 onError
      onComplete?.()
      return
    }
    onError?.(error instanceof Error ? error : new Error(String(error)))
  }
}

// 新增会话
export const sessionAdd = (): Promise<SessionAddResponse> => {
  return http.post('/user/session/add')
}

// 编辑会话
export const sessionSave = (): Promise<SessionListResponse> => {
  return http.post('/user/session/save')
}

// 删除会话
export const sessionDelete = (data: {
  id: number
}): Promise<{ message: string }> => {
  return http.post('/user/session/delete', data)
}

// 文件上传接口
export interface UploadFileResponse {
  original_name: string
  saved_name: string
  save_path: string
  file_size: number
  content_type: string
  error_message?: string // 上传错误信息，存在则表示上传失败
}

export interface UploadResponse {
  uploads: UploadFileResponse[]
}

export const uploadFiles = (files: File[]): Promise<UploadResponse> => {
  const formData = new FormData()
  files.forEach(file => {
    formData.append('file', file)
  })

  return http.post('/user/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}
