export interface ChatFile {
  id: string
  name: string
  type: string
  size: string
  originalFile?: File
}

export interface ChatMessage {
  id: string
  type: 'user' | 'ai'
  content: string
  timestamp: Date
  streaming?: boolean
  isStreaming?: boolean
  liked?: boolean
  files?: ChatFile[]
  terminated?: boolean // 标识消息是否被终止
}

export interface ChatOptions {
  model?: string
  temperature?: number
  maxTokens?: number
}

export interface StreamingResponse {
  id: string
  content: string
  type: 'delta' | 'complete' | 'error'
  timestamp: Date
}

export interface Session {
  id: number
  title: string
  created_at: number // 时间戳格式
  model_id: number
}

export interface SessionListResponse {
  sessions: Session[]
}

export interface SessionAddResponse {
  id: number
  title: string
  model_id: number
}

export interface Model {
  id: number
  name: string
}

export interface ModelListResponse {
  models: Model[]
}

// 会话消息详情
export interface SessionMessage {
  id: number
  session_id: number
  request_id: number
  content: string
  return: string
  created_at: number
  ex: string
}

// 会话详情响应
export interface SessionInfoResponse {
  sessions: SessionMessage[]
}

// 会话详情请求参数
export interface SessionInfoParams {
  session_id: number
  id?: number // 游标ID，用于分页
  num?: number // 每页数量
}
