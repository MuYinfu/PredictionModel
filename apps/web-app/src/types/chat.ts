export interface ChatFile {
  id: string
  original_name: string // 原始文件名，与后端字段一致
  saved_name: string // 保存的文件名，与后端字段一致
  save_path: string // 上传后的文件路径
  file_size: number // 文件大小，与后端字段一致
  content_type: string // 文件类型，与后端字段一致
  error_message?: string // 上传错误信息，存在则表示上传失败
  originalFile?: File // 前端使用的原始文件对象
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

// 向上加载后的滚动模式
// reveal: 展示新加载的顶部内容（向上滚动新增高度）
// anchor: 保持原视口位置不变（向下补偿新增高度）
export type LoadMoreMode = 'reveal' | 'anchor'

// 会话消息详情
export interface SessionMessage {
  id: number
  session_id: number
  request_id: number
  content: string
  return: string
  created_at: number
  ex: string
  // 后端新增：本次会话发送的文件，用于回显
  file?: {
    name: string
    path: string
    content_type: string
    size: number
  }[]
  finished: number // 0为正常结束，1为异常结束
  think: number // 是否开启深度思考，0为否，1为是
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
