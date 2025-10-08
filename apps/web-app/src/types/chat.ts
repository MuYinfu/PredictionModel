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
