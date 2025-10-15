import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { sessionList, modelList, sessionDelete, sessionAdd } from '@/api/chat'
import type {
  Session,
  SessionListResponse,
  Model,
  ModelListResponse,
  LoadMoreMode,
} from '@/types/chat'
import { ElMessage } from 'element-plus'

export const useChatStore = defineStore('chat', () => {
  // 状态
  const sessions = ref<Session[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const currentSessionId = ref<number | null>(null)

  // 模型相关状态
  const models = ref<Model[]>([])
  const modelsLoading = ref(false)
  const modelsError = ref<string | null>(null)
  const selectedModel = ref<Model | null>(null)
  // 加载更多滚动模式（AB测试）
  const loadMoreMode = ref<LoadMoreMode>(
    (localStorage.getItem('load_more_mode') as LoadMoreMode) || 'reveal'
  )

  // 计算属性
  const currentSession = computed(() => {
    if (!currentSessionId.value) return null
    return (
      sessions.value.find(session => session.id === currentSessionId.value) ||
      null
    )
  })

  const sessionCount = computed(() => sessions.value.length)

  // 获取会话列表
  const fetchSessions = async () => {
    loading.value = true
    error.value = null

    try {
      const response: SessionListResponse = await sessionList()
      sessions.value = response.sessions || []
      console.log('会话列表获取成功:', response.sessions)
    } catch (err: any) {
      error.value = err.message || '获取会话列表失败'
      console.error('获取会话列表失败:', err)
      ElMessage.error('获取会话列表失败')
    } finally {
      loading.value = false
    }
  }

  // 设置当前会话
  const setCurrentSession = (sessionId: number | null) => {
    currentSessionId.value = sessionId
  }

  // 添加新会话到列表
  const addSession = (session: Session) => {
    sessions.value.unshift(session) // 添加到列表开头
  }

  // 创建新会话
  const createSession = async (): Promise<Session> => {
    try {
      const response = await sessionAdd()
      const newSession: Session = {
        id: response.id,
        title: response.title,
        created_at: Date.now() / 1000, // 转换为秒级时间戳
        model_id: response.model_id,
      }

      // 添加到本地会话列表
      addSession(newSession)

      // 设置为当前会话
      setCurrentSession(newSession.id)

      console.log('新增会话成功:', newSession)
      return newSession
    } catch (err: any) {
      console.error('新增会话失败:', err)
      ElMessage.error(err.message || '新增会话失败')
      throw err
    }
  }

  // 更新会话
  const updateSession = (sessionId: number, updates: Partial<Session>) => {
    const index = sessions.value.findIndex(session => session.id === sessionId)
    if (index !== -1) {
      sessions.value[index] = { ...sessions.value[index], ...updates }
    }
  }

  // 删除会话
  const removeSession = async (sessionId: number) => {
    try {
      // 调用后端删除接口
      await sessionDelete({ id: sessionId })

      // 删除成功后，从本地状态中移除
      const index = sessions.value.findIndex(
        session => session.id === sessionId
      )
      if (index !== -1) {
        sessions.value.splice(index, 1)
        // 如果删除的是当前会话，清空当前会话
        if (currentSessionId.value === sessionId) {
          currentSessionId.value = null
        }
      }

      ElMessage.success('会话删除成功')
    } catch (err: any) {
      console.error('删除会话失败:', err)
      ElMessage.error(err.message || '删除会话失败')
      throw err // 重新抛出错误，让调用方知道删除失败
    }
  }

  // 清空所有会话
  const clearSessions = () => {
    sessions.value = []
    currentSessionId.value = null
  }

  // 获取模型列表
  const fetchModels = async () => {
    modelsLoading.value = true
    modelsError.value = null

    try {
      const response: ModelListResponse = await modelList()
      models.value = response.models || []

      // 如果没有选中的模型且有可用模型，默认选中第一个
      if (!selectedModel.value && models.value.length > 0) {
        selectedModel.value = models.value[0]
      }

      console.log('模型列表获取成功:', response.models)
    } catch (err: any) {
      modelsError.value = err.message || '获取模型列表失败'
      console.error('获取模型列表失败:', err)
      ElMessage.error('获取模型列表失败')
    } finally {
      modelsLoading.value = false
    }
  }

  // 设置选中的模型
  const setSelectedModel = (model: Model) => {
    selectedModel.value = model
  }

  // 格式化时间戳为可读格式
  const formatSessionTime = (timestamp: number) => {
    const date = new Date(timestamp * 1000) // 转换为毫秒
    const now = new Date()
    const diff = now.getTime() - date.getTime()

    // 小于1分钟
    if (diff < 60 * 1000) {
      return '刚刚'
    }

    // 小于1小时
    if (diff < 60 * 60 * 1000) {
      return `${Math.floor(diff / (60 * 1000))}分钟前`
    }

    // 小于1天
    if (diff < 24 * 60 * 60 * 1000) {
      return `${Math.floor(diff / (60 * 60 * 1000))}小时前`
    }

    // 大于1天，显示具体日期
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return {
    // 状态
    sessions,
    loading,
    error,
    currentSessionId,

    // 模型相关状态
    models,
    modelsLoading,
    modelsError,
    selectedModel,
    loadMoreMode,

    // 计算属性
    currentSession,
    sessionCount,

    // 方法
    fetchSessions,
    setCurrentSession,
    addSession,
    createSession,
    updateSession,
    removeSession,
    clearSessions,
    formatSessionTime,

    // 模型相关方法
    fetchModels,
    setSelectedModel,
  }
})
